// Edit this file to change the account or tune behaviour. Nothing else needs to change.
window.CONFIG = {
  username: "bobcatapano",
  siteName: "Rob’s GitHub",
  tagline: "Public projects by bobcatapano, loaded live from GitHub with each README and a link to the code.",
  hideForks: false,          // true = list only repos you created yourself
  hideArchived: false,       // true = skip archived repos
  excludeRepos: [],          // repo names to leave out, e.g. ["Xamarin"]
  cacheMinutes: 10,          // repo list is cached per browser tab to stay under GitHub's 60 requests/hour limit
  // Lines matching any of these patterns are removed from READMEs before they are shown.
  redactPatterns: [/^.*Student ID.*$/gim]
};
