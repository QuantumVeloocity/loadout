import type {
  AppCategory,
  ApplicationRecord,
  CuratedCollection,
  OperatingSystem,
  PackageManager,
} from './types.ts';

export interface SeedAppInput {
  slug: string;
  name: string;
  publisher: string;
  summary: string;
  description: string;
  category: AppCategory;
  websiteUrl: string;
  license: string;
  iconUrl: string;
  iconSource: string;
  featured: boolean;
  mappings: Array<{
    os: OperatingSystem;
    manager: PackageManager;
    packageId: string;
    sourceRepo: string;
    manifestUrl: string;
  }>;
}


export const INITIAL_APPS: SeedAppInput[] = [
  {
    slug: 'visual-studio-code',
    name: 'Visual Studio Code',
    publisher: 'Microsoft',
    summary: 'Lightweight, extensible source-code editor with integrated terminal and debugging.',
    description:
      'Visual Studio Code combines the simplicity of a source code editor with powerful developer tooling, including IntelliSense code completion, built-in Git workflows, and a vast extension ecosystem.',
    category: 'Developer Tools',
    websiteUrl: 'https://code.visualstudio.com/',
    license: 'Proprietary / MIT Core',
    iconUrl: 'https://dl.flathub.org/media/com/visualstudio/code/7ea32b6717c666e791c747955a40fcdf/icons/128x128/com.visualstudio.code.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Microsoft.VisualStudioCode', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/m/Microsoft/VisualStudioCode' },
      { os: 'macos', manager: 'homebrew', packageId: 'visual-studio-code', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/visual-studio-code' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.visualstudio.code', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.visualstudio.code' },
    ],
  },
  {
    slug: 'mozilla-firefox',
    name: 'Mozilla Firefox',
    publisher: 'Mozilla',
    summary: 'Fast, open-source web browser built with strong tracking protection.',
    description:
      'Firefox blocks third-party trackers by default, supports rich developer tools, and syncs bookmarks and tabs privately across devices without proprietary lock-in.',
    category: 'Browsers',
    websiteUrl: 'https://www.mozilla.org/firefox/',
    license: 'MPL-2.0',
    iconUrl: 'https://dl.flathub.org/media/icons/128x128/org.mozilla.firefox.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Mozilla.Firefox', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/m/Mozilla/Firefox' },
      { os: 'macos', manager: 'homebrew', packageId: 'firefox', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/firefox' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.mozilla.firefox', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.mozilla.firefox' },
    ],
  },
  {
    slug: 'google-chrome',
    name: 'Google Chrome',
    publisher: 'Google',
    summary: 'Widely supported Chromium web browser with Google account sync.',
    description:
      'Google Chrome delivers fast web rendering, automatic security updates, and seamless integration with Google Workspace and browser developer tools.',
    category: 'Browsers',
    websiteUrl: 'https://www.google.com/chrome/',
    license: 'Proprietary',
    iconUrl: 'https://dl.flathub.org/media/com/google/Chrome/44178f5c2e50642fe8eb841bf7d6bff7/icons/128x128/com.google.Chrome.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Google.Chrome', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/g/Google/Chrome' },
      { os: 'macos', manager: 'homebrew', packageId: 'google-chrome', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/google-chrome' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.google.Chrome', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.google.Chrome' },
    ],
  },
  {
    slug: 'brave-browser',
    name: 'Brave Browser',
    publisher: 'Brave Software',
    summary: 'Privacy-first Chromium browser that blocks ads and trackers out of the box.',
    description:
      'Brave strips invasive trackers, fingerprint scripts, and intrusive ads by default while remaining compatible with Chrome extensions.',
    category: 'Browsers',
    websiteUrl: 'https://brave.com/',
    license: 'MPL-2.0',
    iconUrl: 'https://dl.flathub.org/media/com/brave/Browser/d565a7f23610147f8df15368ecc24fe5/icons/128x128/com.brave.Browser.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Brave.Brave', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/b/Brave/Brave' },
      { os: 'macos', manager: 'homebrew', packageId: 'brave-browser', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/brave-browser' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.brave.Browser', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.brave.Browser' },
    ],
  },
  {
    slug: 'vivaldi',
    name: 'Vivaldi',
    publisher: 'Vivaldi Technologies',
    summary: 'Highly customizable Chromium browser with tab tiling, workspaces, and built-in mail.',
    description:
      'Vivaldi puts tab stacking, split-screen views, keyboard command chains, and tracker blocking into a power-user desktop browser.',
    category: 'Browsers',
    websiteUrl: 'https://vivaldi.com/',
    license: 'Proprietary / Chromium',
    iconUrl: 'https://dl.flathub.org/media/com/vivaldi/Vivaldi/5d4a00c32dc77b3b23912fe42c6ec8eb/icons/128x128/com.vivaldi.Vivaldi.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Vivaldi.Vivaldi', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/v/Vivaldi/Vivaldi' },
      { os: 'macos', manager: 'homebrew', packageId: 'vivaldi', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/vivaldi' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.vivaldi.Vivaldi', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.vivaldi.Vivaldi' },
    ],
  },
  {
    slug: 'librewolf',
    name: 'LibreWolf',
    publisher: 'LibreWolf Community',
    summary: 'Privacy-hardened fork of Firefox with telemetry removed and uBlock Origin pre-installed.',
    description:
      'LibreWolf strips Mozilla telemetry and Pocket integrations while shipping strict tracking protection and fingerprint hardening out of the box.',
    category: 'Browsers',
    websiteUrl: 'https://librewolf.net/',
    license: 'MPL-2.0',
    iconUrl: 'https://dl.flathub.org/media/io/gitlab/librewolf-community/dc889878bc18789672b3c2b953afa174/icons/128x128/io.gitlab.librewolf-community.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'LibreWolf.LibreWolf', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/l/LibreWolf/LibreWolf' },
      { os: 'macos', manager: 'homebrew', packageId: 'librewolf', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/librewolf' },
      { os: 'linux', manager: 'flatpak', packageId: 'io.gitlab.librewolf-community', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/io.gitlab.librewolf-community' },
    ],
  },
  {
    slug: 'tor-browser',
    name: 'Tor Browser',
    publisher: 'The Tor Project',
    summary: 'Anonymous web browser routing traffic through the Tor network to defend against tracking.',
    description:
      'Tor Browser isolates each site you visit and routes encrypted traffic through multi-hop relays to prevent network surveillance.',
    category: 'Browsers',
    websiteUrl: 'https://www.torproject.org/',
    license: 'MPL-2.0 / BSD',
    iconUrl: 'https://dl.flathub.org/media/org/torproject/torbrowser-launcher/159e561fb04136a254cb33a31f7bed08/icons/128x128/org.torproject.torbrowser-launcher.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'TorProject.TorBrowser', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/t/TorProject/TorBrowser' },
      { os: 'macos', manager: 'homebrew', packageId: 'tor-browser', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/tor-browser' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.torproject.torbrowser-launcher', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.torproject.torbrowser-launcher' },
    ],
  },
  {
    slug: 'git',
    name: 'Git',
    publisher: 'The Git Project',
    summary: 'Distributed version control system for tracking source code history.',
    description:
      'Git is the standard distributed version control tool used across open-source and commercial software engineering teams for branching, merging, and release workflows.',
    category: 'Developer Tools',
    websiteUrl: 'https://git-scm.com/',
    license: 'GPL-2.0',
    iconUrl: 'https://git-scm.com/favicon.png',
    iconSource: 'Publisher Official Favicon',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Git.Git', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/g/Git/Git' },
      { os: 'macos', manager: 'homebrew', packageId: 'formula:git', sourceRepo: 'Homebrew/homebrew-core', manifestUrl: 'https://formulae.brew.sh/formula/git' },
    ],
  },
  {
    slug: 'nodejs-lts',
    name: 'Node.js LTS',
    publisher: 'OpenJS Foundation',
    summary: 'Long-term support JavaScript runtime built on V8 with npm included.',
    description:
      'Node.js LTS provides the standard server and CLI JavaScript runtime for web development, build tools, and automation scripts.',
    category: 'Developer Tools',
    websiteUrl: 'https://nodejs.org/',
    license: 'MIT',
    iconUrl: 'https://nodejs.org/apple-touch-icon.png',
    iconSource: 'Publisher Apple Touch Icon',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'OpenJS.NodeJS.LTS', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/o/OpenJS/NodeJS/LTS' },
      { os: 'macos', manager: 'homebrew', packageId: 'formula:node', sourceRepo: 'Homebrew/homebrew-core', manifestUrl: 'https://formulae.brew.sh/formula/node' },
    ],
  },
  {
    slug: 'python-3-12',
    name: 'Python 3.12',
    publisher: 'Python Software Foundation',
    summary: 'Official Python 3.12 interpreter, standard library, and pip package tool.',
    description:
      'Python 3.12 powers scripting, data science, automation, and backend development across desktop platforms.',
    category: 'Developer Tools',
    websiteUrl: 'https://www.python.org/',
    license: 'PSF-2.0',
    iconUrl: 'https://www.python.org/static/apple-touch-icon-144x144-precomposed.png',
    iconSource: 'Publisher Apple Touch Icon',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Python.Python.3.12', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/p/Python/Python/3.12' },
      { os: 'macos', manager: 'homebrew', packageId: 'formula:python@3.12', sourceRepo: 'Homebrew/homebrew-core', manifestUrl: 'https://formulae.brew.sh/formula/python@3.12' },
    ],
  },
  {
    slug: 'dbeaver',
    name: 'DBeaver Community',
    publisher: 'DBeaver Corp',
    summary: 'Universal SQL client for PostgreSQL, MySQL, SQLite, and cloud databases.',
    description:
      'DBeaver connects to dozens of relational and analytical databases with ER diagrams, inline table editing, and SQL autocomplete.',
    category: 'Developer Tools',
    websiteUrl: 'https://dbeaver.io/',
    license: 'Apache-2.0',
    iconUrl: 'https://dl.flathub.org/media/io/dbeaver/DBeaverCommunity/ce38e92152a7fe136a1649baf40d6675/icons/128x128/io.dbeaver.DBeaverCommunity.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'DBeaver.DBeaver', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/d/DBeaver/DBeaver' },
      { os: 'macos', manager: 'homebrew', packageId: 'dbeaver-community', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/dbeaver-community' },
      { os: 'linux', manager: 'flatpak', packageId: 'io.dbeaver.DBeaverCommunity', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/io.dbeaver.DBeaverCommunity' },
    ],
  },
  {
    slug: 'jetbrains-toolbox',
    name: 'JetBrains Toolbox',
    publisher: 'JetBrains',
    summary: 'Unified manager for installing and updating IntelliJ IDEA, PyCharm, WebStorm, and Rider.',
    description:
      'JetBrains Toolbox handles clean updates, parallel IDE versions, and quick project opening across JetBrains developer tools.',
    category: 'Developer Tools',
    websiteUrl: 'https://www.jetbrains.com/toolbox-app/',
    license: 'Proprietary',
    iconUrl: 'https://www.jetbrains.com/apple-touch-icon.png',
    iconSource: 'Publisher Apple Touch Icon',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'JetBrains.Toolbox', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/j/JetBrains/Toolbox' },
      { os: 'macos', manager: 'homebrew', packageId: 'jetbrains-toolbox', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/jetbrains-toolbox' },
    ],
  },
  {
    slug: 'obsidian',
    name: 'Obsidian',
    publisher: 'Dynalist Inc.',
    summary: 'Private, local-first Markdown knowledge base and connected note workspace.',
    description:
      'Obsidian stores your notes as plain Markdown files on your own drive while giving you bidirectional linking, graph views, and community plugins.',
    category: 'Productivity',
    websiteUrl: 'https://obsidian.md/',
    license: 'Proprietary',
    iconUrl: 'https://dl.flathub.org/media/md/obsidian/Obsidian/cf7bc04e771397dee717a90628eeba9d/icons/128x128/md.obsidian.Obsidian.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Obsidian.Obsidian', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/o/Obsidian/Obsidian' },
      { os: 'macos', manager: 'homebrew', packageId: 'obsidian', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/obsidian' },
      { os: 'linux', manager: 'flatpak', packageId: 'md.obsidian.Obsidian', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/md.obsidian.Obsidian' },
    ],
  },
  {
    slug: 'notion',
    name: 'Notion',
    publisher: 'Notion Labs',
    summary: 'Collaborative workspace for team wikis, docs, databases, and project tracking.',
    description:
      'Notion brings documents, tasks, and structured project databases together in a flexible desktop workspace.',
    category: 'Productivity',
    websiteUrl: 'https://www.notion.so/',
    license: 'Proprietary',
    iconUrl: '/icons/notion.svg',
    iconSource: 'Publisher Official Icon',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Notion.Notion', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/n/Notion/Notion' },
      { os: 'macos', manager: 'homebrew', packageId: 'notion', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/notion' },
    ],
  },
  {
    slug: 'libreoffice',
    name: 'LibreOffice',
    publisher: 'The Document Foundation',
    summary: 'Free, open-source office suite including Writer, Calc, and Impress.',
    description:
      'LibreOffice opens and edits DOCX, XLSX, PPTX, and OpenDocument formats completely offline without subscription accounts.',
    category: 'Productivity',
    websiteUrl: 'https://www.libreoffice.org/',
    license: 'MPL-2.0',
    iconUrl: 'https://dl.flathub.org/media/org/libreoffice/LibreOffice/9bc0d4cdf95bcb5be93498017ff893a3/icons/128x128/org.libreoffice.LibreOffice.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'TheDocumentFoundation.LibreOffice', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/t/TheDocumentFoundation/LibreOffice' },
      { os: 'macos', manager: 'homebrew', packageId: 'libreoffice', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/libreoffice' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.libreoffice.LibreOffice', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.libreoffice.LibreOffice' },
    ],
  },
  {
    slug: 'todoist',
    name: 'Todoist',
    publisher: 'Doist',
    summary: 'Clean task manager and daily planner with natural-language due dates and sync.',
    description:
      'Todoist keeps personal checklists, recurring reminders, and shared project boards synced cleanly across desktop and mobile.',
    category: 'Productivity',
    websiteUrl: 'https://todoist.com/',
    license: 'Proprietary',
    iconUrl: 'https://dl.flathub.org/media/com/todoist/Todoist/8c340fe4fe72c89f49fb3e06a333ac58/icons/128x128/com.todoist.Todoist.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Doist.Todoist', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/d/Doist/Todoist' },
      { os: 'macos', manager: 'homebrew', packageId: 'todoist-app', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/todoist-app' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.todoist.Todoist', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.todoist.Todoist' },
    ],
  },
  {
    slug: 'calibre',
    name: 'Calibre',
    publisher: 'Kovid Goyal',
    summary: 'Complete e-book library manager, format converter, and e-reader sync suite.',
    description:
      'Calibre organizes EPUB, PDF, and MOBI collections, edits metadata, converts formats, and syncs directly with Kindle and Kobo devices.',
    category: 'Productivity',
    websiteUrl: 'https://calibre-ebook.com/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/com/calibre_ebook/calibre/b5922141dd5c5c7d01fa8336524ade0a/icons/128x128/com.calibre_ebook.calibre.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'calibre.calibre', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/c/calibre/calibre' },
      { os: 'macos', manager: 'homebrew', packageId: 'calibre', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/calibre' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.calibre_ebook.calibre', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.calibre_ebook.calibre' },
    ],
  },
  {
    slug: 'vlc',
    name: 'VLC media player',
    publisher: 'VideoLAN',
    summary: 'Open-source cross-platform media player that plays nearly any audio or video format.',
    description:
      'VLC handles local video files, network streams, subtitles, and lossless audio without requiring external codec packs or ads.',
    category: 'Media & Design',
    websiteUrl: 'https://www.videolan.org/vlc/',
    license: 'GPL-2.0',
    iconUrl: 'https://dl.flathub.org/media/org/videolan/VLC/c1c97dde88a22efc4a61b9737d318570/icons/128x128/org.videolan.VLC.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'VideoLAN.VLC', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/v/VideoLAN/VLC' },
      { os: 'macos', manager: 'homebrew', packageId: 'vlc', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/vlc' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.videolan.VLC', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.videolan.VLC' },
    ],
  },
  {
    slug: 'obs-studio',
    name: 'OBS Studio',
    publisher: 'OBS Project',
    summary: 'Open-source screen recording and live streaming studio with scene mixing.',
    description:
      'OBS Studio captures crisp desktop video, microphone audio, and camera feeds for tutorials, demos, and livestreams with hardware encoding.',
    category: 'Media & Design',
    websiteUrl: 'https://obsproject.com/',
    license: 'GPL-2.0',
    iconUrl: 'https://dl.flathub.org/media/com/obsproject/Studio/96d6415bfdde18eb1806407f2d4bb361/icons/128x128/com.obsproject.Studio.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'OBSProject.OBSStudio', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/o/OBSProject/OBSStudio' },
      { os: 'macos', manager: 'homebrew', packageId: 'obs', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/obs' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.obsproject.Studio', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.obsproject.Studio' },
    ],
  },
  {
    slug: 'blender',
    name: 'Blender',
    publisher: 'Blender Foundation',
    summary: 'Free and open-source 3D modeling, sculpting, animation, and rendering suite.',
    description:
      'Blender covers the entire 3D production pipeline from geometry nodes and Cycles raytracing to video editing and rigging.',
    category: 'Media & Design',
    websiteUrl: 'https://www.blender.org/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/org/blender/Blender/01beb69fc29f78483cfd73d724fc8fc8/icons/128x128/org.blender.Blender.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'BlenderFoundation.Blender', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/b/BlenderFoundation/Blender' },
      { os: 'macos', manager: 'homebrew', packageId: 'blender', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/blender' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.blender.Blender', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.blender.Blender' },
    ],
  },
  {
    slug: 'gimp',
    name: 'GIMP',
    publisher: 'The GIMP Team',
    summary: 'Open-source raster image editor for photo retouching and digital artwork.',
    description:
      'GIMP offers layered image manipulation, custom brushes, color profiles, and extensible plugin workflows.',
    category: 'Media & Design',
    websiteUrl: 'https://www.gimp.org/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/org/gimp/GIMP/800933a572869e1c8daee367dc2287cb/icons/128x128/org.gimp.GIMP.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'GIMP.GIMP', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/g/GIMP/GIMP' },
      { os: 'macos', manager: 'homebrew', packageId: 'gimp', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/gimp' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.gimp.GIMP', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.gimp.GIMP' },
    ],
  },
  {
    slug: 'audacity',
    name: 'Audacity',
    publisher: 'Audacity Team',
    summary: 'Multi-track open-source audio editor and recorder for podcasts and voiceovers.',
    description:
      'Audacity records live microphone or system audio and includes spectral editing, noise reduction, and VST/LV2 plugin effects.',
    category: 'Media & Design',
    websiteUrl: 'https://www.audacityteam.org/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/org/audacityteam/Audacity/4f611ff783630fd884cc53fd9d962407/icons/128x128/org.audacityteam.Audacity.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Audacity.Audacity', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/a/Audacity/Audacity' },
      { os: 'macos', manager: 'homebrew', packageId: 'audacity', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/audacity' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.audacityteam.Audacity', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.audacityteam.Audacity' },
    ],
  },
  {
    slug: 'spotify',
    name: 'Spotify',
    publisher: 'Spotify AB',
    summary: 'Desktop music and podcast streaming player with offline playlist downloads.',
    description:
      'Spotify provides keyboard media control integration, curated playlists, and synced playback across desktop and mobile.',
    category: 'Media & Design',
    websiteUrl: 'https://www.spotify.com/',
    license: 'Proprietary',
    iconUrl: 'https://dl.flathub.org/media/com/spotify/Client/2be38d678bbcc0e04cec0c19c60a80fe/icons/128x128/com.spotify.Client.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Spotify.Spotify', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/s/Spotify/Spotify' },
      { os: 'macos', manager: 'homebrew', packageId: 'spotify', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/spotify' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.spotify.Client', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.spotify.Client' },
    ],
  },
  {
    slug: 'handbrake',
    name: 'HandBrake',
    publisher: 'HandBrake Team',
    summary: 'Open-source video transcoder converting almost any video format to MP4/MKV.',
    description:
      'HandBrake compresses large camera or screen recordings cleanly with hardware encoding presets and batch queues.',
    category: 'Media & Design',
    websiteUrl: 'https://handbrake.fr/',
    license: 'GPL-2.0',
    iconUrl: 'https://dl.flathub.org/media/fr/handbrake/ghb/ba64e7a37b2b3270d6065fdca313dfa3/icons/128x128/fr.handbrake.ghb.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'HandBrake.HandBrake', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/h/HandBrake/HandBrake' },
      { os: 'macos', manager: 'homebrew', packageId: 'handbrake-app', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/handbrake-app' },
      { os: 'linux', manager: 'flatpak', packageId: 'fr.handbrake.ghb', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/fr.handbrake.ghb' },
    ],
  },
  {
    slug: 'discord',
    name: 'Discord',
    publisher: 'Discord Inc.',
    summary: 'Voice, video, and community text chat built for teams, friends, and open-source groups.',
    description:
      'Discord organizes channels, low-latency voice rooms, and screen sharing across desktop platforms.',
    category: 'Communication',
    websiteUrl: 'https://discord.com/',
    license: 'Proprietary',
    iconUrl: 'https://dl.flathub.org/media/com/discordapp/Discord/2629912169a8287b5fa9209f6468451c/icons/128x128/com.discordapp.Discord.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Discord.Discord', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/d/Discord/Discord' },
      { os: 'macos', manager: 'homebrew', packageId: 'discord', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/discord' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.discordapp.Discord', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.discordapp.Discord' },
    ],
  },
  {
    slug: 'thunderbird',
    name: 'Mozilla Thunderbird',
    publisher: 'MZLA Technologies',
    summary: 'Open-source email, calendar, and RSS client with local message archiving.',
    description:
      'Thunderbird manages multiple IMAP/POP accounts, OpenPGP encryption, calendars, and address books in one unified desktop application.',
    category: 'Communication',
    websiteUrl: 'https://www.thunderbird.net/',
    license: 'MPL-2.0',
    iconUrl: 'https://dl.flathub.org/media/icons/128x128/org.mozilla.Thunderbird.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Mozilla.Thunderbird', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/m/Mozilla/Thunderbird' },
      { os: 'macos', manager: 'homebrew', packageId: 'thunderbird', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/thunderbird' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.mozilla.Thunderbird', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.mozilla.Thunderbird' },
    ],
  },
  {
    slug: 'zoom',
    name: 'Zoom Workplace',
    publisher: 'Zoom',
    summary: 'Video conferencing, screen sharing, and virtual meetings desktop client.',
    description:
      'Zoom Workplace provides reliable HD video calls, breakout rooms, and screen annotation for remote teams.',
    category: 'Communication',
    websiteUrl: 'https://zoom.us/',
    license: 'Proprietary',
    iconUrl: 'https://dl.flathub.org/media/us/zoom/Zoom/4c27847441e36b86260f273a500acbc6/icons/128x128/us.zoom.Zoom.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Zoom.Zoom', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/z/Zoom/Zoom' },
      { os: 'macos', manager: 'homebrew', packageId: 'zoom', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/zoom' },
      { os: 'linux', manager: 'flatpak', packageId: 'us.zoom.Zoom', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/us.zoom.Zoom' },
    ],
  },
  {
    slug: 'telegram-desktop',
    name: 'Telegram Desktop',
    publisher: 'Telegram Messenger',
    summary: 'Fast cloud-synced messaging client with large file sharing and channels.',
    description:
      'Telegram Desktop delivers instant multi-device messaging, keyboard shortcuts, and native desktop notifications.',
    category: 'Communication',
    websiteUrl: 'https://desktop.telegram.org/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/org/telegram/desktop/b664a60b167b8faad664ec5fe22480fd/icons/128x128/org.telegram.desktop.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Telegram.TelegramDesktop', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/t/Telegram/TelegramDesktop' },
      { os: 'macos', manager: 'homebrew', packageId: 'telegram', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/telegram' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.telegram.desktop', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.telegram.desktop' },
    ],
  },
  {
    slug: 'bitwarden',
    name: 'Bitwarden',
    publisher: 'Bitwarden Inc.',
    summary: 'Open-source password manager with end-to-end encrypted vault sync.',
    description:
      'Bitwarden stores logins, passkeys, secure notes, and TOTP codes in a zero-knowledge encrypted vault audited by independent security researchers.',
    category: 'Security & Privacy',
    websiteUrl: 'https://bitwarden.com/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/com/bitwarden/desktop/4485dc0b685aba0e51472cb8a052df8d/icons/128x128/com.bitwarden.desktop.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Bitwarden.Bitwarden', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/b/Bitwarden/Bitwarden' },
      { os: 'macos', manager: 'homebrew', packageId: 'bitwarden', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/bitwarden' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.bitwarden.desktop', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.bitwarden.desktop' },
    ],
  },
  {
    slug: 'proton-vpn',
    name: 'Proton VPN',
    publisher: 'Proton AG',
    summary: 'Open-source, audited Swiss VPN with kill switch and NetShield ad blocking.',
    description:
      'Proton VPN routes traffic through encrypted WireGuard and OpenVPN tunnels with independently audited client apps.',
    category: 'Security & Privacy',
    websiteUrl: 'https://protonvpn.com/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/com/protonvpn/www/1df8391550a589284d75ed89f3ff05dd/icons/128x128/com.protonvpn.www.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Proton.ProtonVPN', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/p/Proton/ProtonVPN' },
      { os: 'macos', manager: 'homebrew', packageId: 'protonvpn', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/protonvpn' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.protonvpn.www', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.protonvpn.www' },
    ],
  },
  {
    slug: 'mullvad-vpn',
    name: 'Mullvad VPN',
    publisher: 'Mullvad VPN AB',
    summary: 'Privacy-focused WireGuard VPN using anonymous numbered accounts.',
    description:
      'Mullvad VPN avoids email sign-ups and logs, giving desktop users multihop WireGuard tunneling and split tunneling.',
    category: 'Security & Privacy',
    websiteUrl: 'https://mullvad.net/',
    license: 'GPL-3.0',
    iconUrl: 'https://mullvad.net/apple-touch-icon.png',
    iconSource: 'Publisher Apple Touch Icon',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'MullvadVPN.MullvadVPN', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/m/MullvadVPN/MullvadVPN' },
      { os: 'macos', manager: 'homebrew', packageId: 'mullvad-vpn', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/mullvad-vpn' },
    ],
  },
  {
    slug: 'veracrypt',
    name: 'VeraCrypt',
    publisher: 'IDRIX',
    summary: 'Open-source disk encryption for creating encrypted containers and full-drive vaults.',
    description:
      'VeraCrypt protects sensitive backups, USB drives, and partitions with AES, Serpent, and Twofish encryption.',
    category: 'Security & Privacy',
    websiteUrl: 'https://www.veracrypt.fr/',
    license: 'Apache-2.0 / TrueCrypt',
    iconUrl: 'https://raw.githubusercontent.com/veracrypt/VeraCrypt/master/src/Resources/Icons/VeraCrypt-128x128.png',
    iconSource: 'Official VeraCrypt Repository',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'IDRIX.VeraCrypt', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/i/IDRIX/VeraCrypt' },
      { os: 'macos', manager: 'homebrew', packageId: 'veracrypt', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/veracrypt' },
    ],
  },
  {
    slug: 'claude',
    name: 'Claude',
    publisher: 'Anthropic',
    summary: 'Anthropic desktop AI assistant for writing, analysis, coding, and local file workflows.',
    description:
      'Claude for desktop brings Anthropic models into a dedicated native window with quick keyboard access, MCP tool integrations, and fast document reasoning.',
    category: 'AI',
    websiteUrl: 'https://claude.com/download',
    license: 'Proprietary',
    iconUrl: '/icons/claude.svg',
    iconSource: 'Anthropic Official App Icon',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Anthropic.Claude', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/a/Anthropic/Claude' },
      { os: 'macos', manager: 'homebrew', packageId: 'claude', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/claude' },
    ],
  },
  {
    slug: 'chatgpt',
    name: 'ChatGPT',
    publisher: 'OpenAI',
    summary: 'OpenAI desktop client with instant companion shortcut, voice mode, and screen sharing.',
    description:
      'ChatGPT desktop lets you ask questions, analyze screenshots or files, write code, and talk through voice mode directly from your desktop.',
    category: 'AI',
    websiteUrl: 'https://chatgpt.com/',
    license: 'Proprietary',
    iconUrl: 'https://cdn.oaistatic.com/assets/apple-touch-icon-mz9nytnj.webp',
    iconSource: 'OpenAI Official CDN Icon',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'OpenAI.ChatGPT', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/o/OpenAI/ChatGPT' },
      { os: 'macos', manager: 'homebrew', packageId: 'chatgpt', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/chatgpt' },
    ],
  },
  {
    slug: 'google-gemini',
    name: 'Google Gemini',
    publisher: 'Google',
    summary: 'Native desktop AI assistant from Google for fast answers, research, and drafting.',
    description:
      'Google Gemini Desktop puts Gemini on your computer for multimodal prompts, coding help, and deep Workspace & research workflows.',
    category: 'AI',
    websiteUrl: 'https://gemini.google/',
    license: 'Proprietary',
    iconUrl: 'https://cdn.simpleicons.org/googlegemini/8E75B2',
    iconSource: 'Simple Icons Brand Mark',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Google.GeminiDesktop', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/g/Google/GeminiDesktop' },
      { os: 'macos', manager: 'homebrew', packageId: 'google-gemini', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/google-gemini' },
    ],
  },
  {
    slug: 'perplexity',
    name: 'Perplexity',
    publisher: 'Perplexity AI',
    summary: 'Cited AI answer engine and desktop research assistant with live web search.',
    description:
      'Perplexity combines conversational AI models with real-time cited web search so every answer links directly back to its sources.',
    category: 'AI',
    websiteUrl: 'https://www.perplexity.ai/',
    license: 'Proprietary',
    iconUrl: 'https://www.perplexity.ai/apple-touch-icon.png',
    iconSource: 'Perplexity Official Icon',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Perplexity.Perplexity', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/p/Perplexity/Perplexity' },
      { os: 'macos', manager: 'homebrew', packageId: 'perplexity', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/perplexity' },
    ],
  },
  {
    slug: 'ollama',
    name: 'Ollama',
    publisher: 'Ollama',
    summary: 'Run open-weight LLMs locally on your machine with one command and local API.',
    description:
      'Ollama packages open models like Llama, Gemma, Qwen, and Mistral for effortless offline local inference on Windows and macOS.',
    category: 'AI',
    websiteUrl: 'https://ollama.com/',
    license: 'MIT',
    iconUrl: 'https://ollama.com/public/ollama.png',
    iconSource: 'Ollama Official Brand Icon',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Ollama.Ollama', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/o/Ollama/Ollama' },
      { os: 'macos', manager: 'homebrew', packageId: 'ollama-app', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/ollama-app' },
    ],
  },
  {
    slug: 'lm-studio',
    name: 'LM Studio',
    publisher: 'Element Labs',
    summary: 'Desktop GUI for discovering, downloading, and chatting with offline local LLMs.',
    description:
      'LM Studio provides an intuitive local model workbench with GPU offloading, GGUF downloads, and an OpenAI-compatible local server.',
    category: 'AI',
    websiteUrl: 'https://lmstudio.ai/',
    license: 'Proprietary',
    iconUrl: 'https://avatars.githubusercontent.com/u/133744619?v=4',
    iconSource: 'LM Studio GitHub Organization Avatar',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'ElementLabs.LMStudio', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/e/ElementLabs/LMStudio' },
      { os: 'macos', manager: 'homebrew', packageId: 'lm-studio', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/lm-studio' },
    ],
  },
  {
    slug: 'cursor',
    name: 'Cursor',
    publisher: 'Anysphere',
    summary: 'AI-native code editor with multi-file edits, codebase indexing, and inline agents.',
    description:
      'Cursor is built for AI-assisted software engineering with predictive Tab edits, chat across repositories, and natural-language refactoring.',
    category: 'AI',
    websiteUrl: 'https://www.cursor.com/',
    license: 'Proprietary',
    iconUrl: 'https://www.cursor.com/apple-touch-icon.png',
    iconSource: 'Anysphere Official Icon',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Anysphere.Cursor', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/a/Anysphere/Cursor' },
    ],
  },
  {
    slug: 'jan',
    name: 'Jan',
    publisher: 'Menlo Research',
    summary: 'Open-source ChatGPT alternative that runs 100% offline on your desktop.',
    description:
      'Jan is a privacy-first open-source AI desktop app supporting local GGUF models alongside optional cloud API keys.',
    category: 'AI',
    websiteUrl: 'https://jan.ai/',
    license: 'AGPL-3.0',
    iconUrl: 'https://avatars.githubusercontent.com/u/142874811?v=4',
    iconSource: 'Jan Official GitHub Organization Avatar',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Jan.Jan', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/j/Jan/Jan' },
      { os: 'macos', manager: 'homebrew', packageId: 'jan', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/jan' },
    ],
  },
  {
    slug: 'steam',
    name: 'Steam',
    publisher: 'Valve',
    summary: 'PC digital game storefront, library manager, and Proton compatibility layer.',
    description:
      'Steam installs and updates desktop games, manages cloud saves, and powers Proton for Linux gaming.',
    category: 'Gaming',
    websiteUrl: 'https://store.steampowered.com/',
    license: 'Proprietary',
    iconUrl: 'https://dl.flathub.org/media/com/valvesoftware/Steam/71bd4338705ac5f74c133bfbaacaa3d8/icons/128x128/com.valvesoftware.Steam.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Valve.Steam', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/v/Valve/Steam' },
      { os: 'macos', manager: 'homebrew', packageId: 'steam', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/steam' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.valvesoftware.Steam', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.valvesoftware.Steam' },
    ],
  },
  {
    slug: 'epic-games-launcher',
    name: 'Epic Games Launcher',
    publisher: 'Epic Games',
    summary: 'PC game storefront, library manager, and Unreal Engine launcher.',
    description:
      'Epic Games Launcher manages your Epic library, weekly free games, and Unreal Engine installations.',
    category: 'Gaming',
    websiteUrl: 'https://store.epicgames.com/',
    license: 'Proprietary',
    iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/31/Epic_Games_logo.svg',
    iconSource: 'Publisher Official Brand Mark',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'EpicGames.EpicGamesLauncher', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/e/EpicGames/EpicGamesLauncher' },
      { os: 'macos', manager: 'homebrew', packageId: 'epic-games', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/epic-games' },
    ],
  },
  {
    slug: 'gog-galaxy',
    name: 'GOG GALAXY',
    publisher: 'GOG',
    summary: 'DRM-free PC game client unifying GOG, Steam, and Epic game libraries.',
    description:
      'GOG GALAXY installs DRM-free games with optional cloud saves, achievements, and cross-store library syncing.',
    category: 'Gaming',
    websiteUrl: 'https://www.gog.com/galaxy',
    license: 'Proprietary',
    iconUrl: 'https://www.gog.com/apple-touch-icon.png',
    iconSource: 'Publisher Apple Touch Icon',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'GOG.Galaxy', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/g/GOG/Galaxy' },
      { os: 'macos', manager: 'homebrew', packageId: 'gog-galaxy', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/gog-galaxy' },
    ],
  },
  {
    slug: 'heroic-games-launcher',
    name: 'Heroic Games Launcher',
    publisher: 'Heroic Games',
    summary: 'Open-source launcher for Epic Games, GOG, and Amazon Prime Gaming libraries.',
    description:
      'Heroic provides a fast, open-source desktop interface to install and run GOG and Epic games across Windows, macOS, and Linux.',
    category: 'Gaming',
    websiteUrl: 'https://heroicgameslauncher.com/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/com/heroicgameslauncher/hgl/b85d8b8f75c252861e0ece233bf08af5/icons/128x128/com.heroicgameslauncher.hgl.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: true,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'HeroicGamesLauncher.HeroicGamesLauncher', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/h/HeroicGamesLauncher/HeroicGamesLauncher' },
      { os: 'macos', manager: 'homebrew', packageId: 'heroic', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/heroic' },
      { os: 'linux', manager: 'flatpak', packageId: 'com.heroicgameslauncher.hgl', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/com.heroicgameslauncher.hgl' },
    ],
  },
  {
    slug: 'prism-launcher',
    name: 'Prism Launcher',
    publisher: 'Prism Launcher',
    summary: 'Open-source Minecraft launcher with isolated instances and one-click modpacks.',
    description:
      'Prism Launcher manages separate Minecraft modpack instances, Modrinth and CurseForge downloads, and Java versions cleanly.',
    category: 'Gaming',
    websiteUrl: 'https://prismlauncher.org/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/org/prismlauncher/PrismLauncher/c07e5e9a6ba9aaba20f019f3d0c20efb/icons/128x128/org.prismlauncher.PrismLauncher.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'PrismLauncher.PrismLauncher', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/p/PrismLauncher/PrismLauncher' },
      { os: 'macos', manager: 'homebrew', packageId: 'prismlauncher', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/prismlauncher' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.prismlauncher.PrismLauncher', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.prismlauncher.PrismLauncher' },
    ],
  },
  {
    slug: 'retroarch',
    name: 'RetroArch',
    publisher: 'Libretro',
    summary: 'Open-source frontend for classic game preservation cores, shaders, and netplay.',
    description:
      'RetroArch unifies controller mapping, CRT shaders, save states, and achievements across retro console cores.',
    category: 'Gaming',
    websiteUrl: 'https://www.retroarch.com/',
    license: 'GPL-3.0',
    iconUrl: 'https://dl.flathub.org/media/org/libretro/RetroArch/3ee0774bac871b4ff7a8a6927c43b394/icons/128x128/org.libretro.RetroArch.png',
    iconSource: 'Flathub AppStream Metadata',
    featured: false,
    mappings: [
      { os: 'windows', manager: 'winget', packageId: 'Libretro.RetroArch', sourceRepo: 'microsoft/winget-pkgs', manifestUrl: 'https://github.com/microsoft/winget-pkgs/tree/master/manifests/l/Libretro/RetroArch' },
      { os: 'macos', manager: 'homebrew', packageId: 'retroarch', sourceRepo: 'Homebrew/homebrew-cask', manifestUrl: 'https://formulae.brew.sh/cask/retroarch' },
      { os: 'linux', manager: 'flatpak', packageId: 'org.libretro.RetroArch', sourceRepo: 'flathub/flathub', manifestUrl: 'https://flathub.org/apps/org.libretro.RetroArch' },
    ],
  },
];

export const INITIAL_COLLECTIONS = [
  {
    slug: 'fresh-windows-essentials',
    title: 'Fresh PC Essentials',
    subtitle: 'Daily Baseline',
    description:
      'The clean first-boot setup: a fast browser, password vault, media player, notes, and AI assistant.',
    imageKey: 'hero',
    appSlugs: ['mozilla-firefox', 'bitwarden', 'vlc', 'obsidian', 'claude'],
    sortOrder: 1,
  },
  {
    slug: 'ai-assistants-pack',
    title: 'AI Desk',
    subtitle: 'Cloud & Local Models',
    description:
      'Claude, ChatGPT, Google Gemini, Perplexity, and Ollama in one clean starter loadout.',
    imageKey: 'monogram',
    appSlugs: ['claude', 'chatgpt', 'google-gemini', 'perplexity', 'ollama'],
    sortOrder: 2,
  },
  {
    slug: 'developer-workstation',
    title: 'Developer Workstation',
    subtitle: 'Code & Databases',
    description:
      'Editor, version control, Node.js, Python, SQL workbench, and IDE manager in one tidy pass.',
    imageKey: 'dev_desk',
    appSlugs: ['visual-studio-code', 'git', 'nodejs-lts', 'python-3-12', 'dbeaver', 'jetbrains-toolbox'],
    sortOrder: 3,
  },
  {
    slug: 'creator-media-studio',
    title: 'Creator & Media Studio',
    subtitle: 'Audio, 3D & Video',
    description:
      'Open-source creative powerhouses for recording, 3D modeling, photo editing, audio mastering, and transcoding.',
    imageKey: 'creator_studio',
    appSlugs: ['obs-studio', 'blender', 'gimp', 'audacity', 'handbrake', 'vlc'],
    sortOrder: 4,
  },
  {
    slug: 'gaming-and-chat',
    title: 'Gaming & Squad Setup',
    subtitle: 'Stores & Voice',
    description:
      'Essential PC game launchers, modpack manager, voice chat, and streaming capture in one clean script.',
    imageKey: 'monogram',
    appSlugs: ['steam', 'epic-games-launcher', 'heroic-games-launcher', 'prism-launcher', 'discord', 'obs-studio'],
    sortOrder: 5,
  },
];


export function getFallbackCatalogue(): {
  applications: ApplicationRecord[];
  collections: CuratedCollection[];
} {
  const now = '2026-12-12T00:00:00.000Z';
  const applications: ApplicationRecord[] = INITIAL_APPS.map((item, idx) => {
    const appId = idx + 1;
    return {
      id: appId,
      slug: item.slug,
      name: item.name,
      publisher: item.publisher,
      summary: item.summary,
      description: item.description,
      category: item.category,
      websiteUrl: item.websiteUrl,
      license: item.license,
      iconUrl: item.iconUrl,
      iconSource: item.iconSource,
      iconLicenseNote:
        'Official icon sourced from publisher assets or Flathub metadata; trademarks belong to respective publishers.',
      featured: item.featured,
      sponsored: false,
      sponsorLabel: null,
      verified: true,
      createdAt: now,
      updatedAt: now,
      mappings: item.mappings.map((m, mIdx) => ({
        id: appId * 10 + mIdx + 1,
        appId,
        os: m.os,
        manager: m.manager,
        packageId: m.packageId,
        sourceRepo: m.sourceRepo,
        manifestUrl: m.manifestUrl,
        version: null,
        verified: true,
        lastCheckedAt: null,
      })),
    };
  });

  const slugToId = new Map(applications.map((a) => [a.slug, a.id]));
  const collections: CuratedCollection[] = INITIAL_COLLECTIONS.map((col, idx) => ({
    id: idx + 1,
    slug: col.slug,
    title: col.title,
    subtitle: col.subtitle,
    description: col.description,
    imageKey: col.imageKey,
    appSlugs: col.appSlugs,
    appIds: col.appSlugs
      .map((s) => slugToId.get(s))
      .filter((id): id is number => typeof id === 'number'),
    sortOrder: col.sortOrder,
  }));

  return { applications, collections };
}
