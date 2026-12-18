# GitHubRepos

A single-page website that gives quick access to my GitHub repositories. It reads my GitHub account via the GitHub Web APIs, so the page always reflects what is currently on my profile.

## Overview

Instead of maintaining a handwritten list of projects, the page requests GitHub's public repositories and their READMEs each time it loads. New repos appear automatically, and README changes are reflected without editing the site.

## Features

- Repository list pulled dynamically from the GitHub API
- Left sidebar with one link per repository
- Each repository's description and README shown on the page
- Links to the actual GitHub repository
- Styled after the Retro by StrapUI theme (TODO: confirm)
- Only public repositories are listed

## How It Works

1. When the page loads, it requests my public repositories from the GitHub REST API.
2. The repositories are listed in the sidebar.
3. When a repository is selected, the page retrieves its README from the GitHub API and displays it, along with a link to the repository on GitHub.

TODO: list the exact endpoints used (for example, `GET /users/bobcatapano/repos` and `GET /repos/bobcatapano/{repo}/readme`).

## Technologies Used

- HTML, CSS, and JavaScript, with no build step
- [GitHub REST API](https://docs.github.com/en/rest)
- TODO: any libraries (for example, a Markdown renderer for READMEs, or a CSS framework)

## Project Structure

```
GitHubRepos/
├── index.html    # The page, including its markup, styles, and scripts
└── README.md
```

## Running the Site Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/bobcatapano/GitHubRepos.git
   cd GitHubRepos
   ```
2. Open `index.html` in a web browser. An internet connection is required because the page calls the GitHub API.

TODO: if some browsers block the API calls when the file is opened directly, note how to serve it locally (for example, `python -m http.server`).

## Customizing

To show a different GitHub account, change the username in the `index.html` script. TODO: name the variable or line.

## Limitations

- The page calls the GitHub API without authentication, so requests are subject to GitHub's unauthenticated rate limit (60 requests per hour per IP address). If the limit is reached, the page may fail to load until it resets.
- Only public repositories are shown.
- TODO: note how repos without a README are handled.
