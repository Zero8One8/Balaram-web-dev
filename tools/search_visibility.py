"""Generate and verify search discovery files from an explicit public-page list."""

import argparse
import html
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
import re
import sys
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

PRIVATE_ROBOTS = 'User-agent: *\nDisallow: /\n'
START = '<!-- search-visibility:start -->'
END = '<!-- search-visibility:end -->'
SITEMAP_NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
ET.register_namespace('', SITEMAP_NS)


class Head(HTMLParser):
    def __init__(self, markup):
        super().__init__()
        self.in_title = False
        self.done = False
        self.title = ''
        self.meta = {}
        self.canonical = []
        self.structured = False
        self.feed(markup)
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag == 'body':
            self.done = True
        if self.done:
            return
        attributes = dict(attrs)
        if tag == 'title':
            self.in_title = True
        if tag == 'meta':
            key = attributes.get('name') or attributes.get('property') or ''
            self.meta.setdefault(key.lower(), []).append(attributes.get('content') or '')
        if tag == 'link' and 'canonical' in (attributes.get('rel') or '').lower().split():
            self.canonical.append(attributes.get('href'))
        if tag == 'script' and attributes.get('type') == 'application/ld+json':
            self.structured = True

    def handle_endtag(self, tag):
        if tag == 'head':
            self.done = True
        if tag == 'title':
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def inside(root, relative):
    path = PurePosixPath(relative)
    if path.is_absolute() or '..' in path.parts or '\\' in relative:
        raise ValueError(f'Path must stay inside the project: {relative}')
    target = root.joinpath(*path.parts)
    if not target.resolve().is_relative_to(root.resolve()) or target.is_symlink():
        raise ValueError(f'Path leads outside the project or to a symlink: {relative}')
    return target


def public_url(base, route):
    if not re.fullmatch(r'(?:[a-zA-Z0-9_.~-]+/)*(?:[a-zA-Z0-9_.~-]+)?', route):
        raise ValueError(f'Use a public path without a query, fragment or leading slash: {route}')
    if set(route.split('/')) & {'.', '..'}:
        raise ValueError(f'Invalid public path: {route}')
    return base + route


def clean_text(value, label):
    if not isinstance(value, str) or not value.strip() or any(ord(char) < 32 for char in value):
        raise ValueError(f'Provide one nonempty line for {label}')
    return value.strip()


def page_head(source, site_name, page, address, base):
    if source.count(START) != source.count(END) or source.count(START) > 1:
        raise ValueError('Malformed search visibility block')
    source = re.sub(r'\n?' + re.escape(START) + r'.*?' + re.escape(END) + r'\n?',
                    '', source, flags=re.S)
    before = Head(source)
    if any(re.search(r'\b(?:noindex|none)\b', value, flags=re.I)
           for name, values in before.meta.items() if name in ('robots', 'googlebot', 'bingbot')
           for value in values):
        raise ValueError('A listed public HTML page has a noindex directive')
    title = clean_text(' '.join(before.title.split()), 'HTML title')
    description = clean_text(
        ' '.join(next(iter(before.meta.get('description', [])), '').split()) or page.get('description'),
        title,
    )
    active_base = bool(base)
    if active_base and before.canonical and before.canonical != [address]:
        raise ValueError(f'Existing canonical disagrees with {address}')
    tags = []
    if active_base and not before.canonical:
        tags.append(f'<link rel="canonical" href="{html.escape(address, quote=True)}">')
    for key, value in {
        'description': description, 'og:title': title, 'og:description': description,
        'og:type': 'website', 'og:site_name': site_name, 'og:url': address,
    }.items():
        if value and key not in before.meta:
            attr = 'property' if key.startswith('og:') else 'name'
            tags.append(f'<meta {attr}="{key}" content="{html.escape(value, quote=True)}">')
    if active_base and not before.structured:
        data = {'@context': 'https://schema.org', '@type': 'WebPage', 'name': title,
                'description': description, 'url': address,
                'isPartOf': {'@type': 'WebSite', 'name': site_name, 'url': base}}
        payload = json.dumps(data, ensure_ascii=False).replace('<', '\\u003c')
        tags.append(f'<script type="application/ld+json">{payload}</script>')
    if tags:
        boundary = re.search(r'</head\s*>', source, re.I) or re.search(r'</title\s*>', source, re.I)
        if not boundary:
            raise ValueError('Could not locate the explicit or implicit HTML head')
        offset = boundary.end()
        if boundary.group().lower().startswith('</head'):
            offset = boundary.start()
            while offset and source[offset - 1] in ' \t':
                offset -= 1
        block = '\n' + '\n'.join([START, *tags, END]) + '\n'
        source = source[:offset] + block + source[offset:]
    return source, title


def existing_sitemap(path, base):
    tree = ET.parse(path)
    locations = [entry.text for entry in tree.findall(f'{{{SITEMAP_NS}}}url/{{{SITEMAP_NS}}}loc')]
    if not locations or any(not location or not location.startswith(base) or urlsplit(location).query
                            or urlsplit(location).fragment for location in locations):
        raise ValueError('Existing sitemap must contain public URLs under the configured site')
    return set(locations)


def blocks_all_crawlers(policy):
    agents = set()
    rules_seen = False
    for line in policy.splitlines():
        key, _, value = line.split('#', 1)[0].partition(':')
        directive = key.strip().lower()
        if directive == 'user-agent':
            if rules_seen:
                agents.clear()
                rules_seen = False
            agents.add(value.strip())
        elif directive in ('allow', 'disallow'):
            rules_seen = True
            if directive == 'disallow' and value.strip() == '/' and '*' in agents:
                return True
    return False


def public_robots(config):
    paths = config.get('disallow', [])
    if any(not re.fullmatch(r'/[a-zA-Z0-9_./-]+', path) for path in paths):
        raise ValueError('Crawl exclusions must be paths on this site')
    return 'User-agent: *\nAllow: /\n' + ''.join(f'Disallow: {path}\n' for path in paths)


def render(root, config):
    mode = config['mode']
    if mode not in ('public', 'prepared', 'private'):
        raise ValueError(f'Unsupported mode: {mode}')
    output = PurePosixPath(config['output'])
    robots = inside(root, str(output / 'robots.txt'))
    if mode == 'private':
        return {robots: PRIVATE_ROBOTS}

    base = config.get('site_url', '')
    if mode == 'public':
        parsed = urlsplit(base)
        if (parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password
                or any(char.isspace() for char in base) or parsed.query or parsed.fragment
                or not base.endswith('/') or not parsed.path.startswith('/')):
            raise ValueError('Set a confirmed HTTPS site URL ending in a slash')
        public_url(base, parsed.path.lstrip('/'))
    elif base:
        raise ValueError('Prepared mode has no published canonical URL')

    name = clean_text(config['name'], 'site name')
    description = clean_text(config['description'], 'site description')
    pages = config['pages']
    if (mode == 'public' and not pages) or len({page['path'] for page in pages}) != len(pages):
        raise ValueError('List unique public pages explicitly')
    results = {}
    entries = []
    for page in pages:
        address = public_url(base, page['path']) if base else ''
        source = page.get('source')
        if source:
            path = inside(root, source)
            if path in results:
                raise ValueError(f'HTML source occurs more than once: {source}')
            results[path], title = page_head(path.read_text(encoding='utf-8'), name, page, address, base)
        else:
            title = clean_text(page['title'], page['path'])
        entries.append((address, title))

    if mode == 'prepared':
        results[robots] = PRIVATE_ROBOTS
        return results

    sitemap = inside(root, str(output / 'sitemap.xml'))
    if config.get('existing_sitemap'):
        locations = existing_sitemap(sitemap, base)
        if any(address not in locations for address, _ in entries):
            raise ValueError('A listed page is missing from the existing sitemap')
    else:
        tree = ET.Element(f'{{{SITEMAP_NS}}}urlset')
        for address, _ in entries:
            url = ET.SubElement(tree, f'{{{SITEMAP_NS}}}url')
            ET.SubElement(url, f'{{{SITEMAP_NS}}}loc').text = address
        ET.indent(tree)
        results[sitemap] = ET.tostring(tree, encoding='utf-8', xml_declaration=True).decode() + '\n'

    policy = robots.read_text(encoding='utf-8') if robots.exists() else public_robots(config)
    if blocks_all_crawlers(policy):
        raise ValueError('Review a full-domain crawl block before enabling public discovery')
    sitemap_line = f'Sitemap: {base}sitemap.xml'
    results[robots] = policy if sitemap_line in policy.splitlines() else policy.rstrip() + '\n\n' + sitemap_line + '\n'

    links = '\n'.join(f'- [{title.replace("[", "(").replace("]", ")")}]({address})' for address, title in entries)
    results[inside(root, str(output / 'llms.txt'))] = f'# {name}\n\n> {description}\n\n## Pages\n\n{links}\n'
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='verify artifacts with no writes')
    parser.add_argument('--site-url', help='activate a prepared build at this confirmed HTTPS site URL')
    parser.add_argument('--deploy-dir', help='relative directory of the completed static build')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    try:
        config = json.loads((root / 'search-visibility.json').read_text(encoding='utf-8'))
        if args.site_url or args.deploy_dir:
            if not (args.site_url and args.deploy_dir and config['mode'] == 'prepared'):
                raise ValueError('Use both --site-url and --deploy-dir with a prepared static site')
            directory = inside(root, args.deploy_dir)
            if not directory.is_dir() or directory == root:
                raise ValueError('Provide a completed static build directory')
            pages = [dict(page, source=f'{args.deploy_dir}/{page["source"]}') for page in config['pages']]
            config = dict(config, mode='public', site_url=args.site_url, output=args.deploy_dir, pages=pages)
        files = render(root, config)
        changed = [path for path, content in files.items()
                   if not path.is_file() or path.read_bytes() != content.encode('utf-8')]
        if args.check and changed:
            raise ValueError('Run the generator for: ' + ', '.join(str(p.relative_to(root)) for p in changed))
        for path in changed:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(files[path].encode('utf-8'))
        print(f'{config["mode"]}: {len(files)} verified artifacts, {len(changed)} updated')
    except (OSError, ValueError, KeyError, TypeError, ET.ParseError) as error:
        print(f'Search visibility: {error}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
