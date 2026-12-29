<img alt="Misprint" src="banner.png">

---

Misprint is a browser game about spotting fake news. You tell facts from opinions, find the made-up headline, and check a story before you believe it.

It started as Faker Spotter, a toolkit that a secondary school cyberwellness team built for the National Cyberwellness Advocacy Challenge 2021, where it won a Silver award.

Players work through three escape rooms in the browser. Progress is saved on the device, so there are no accounts.

## Features

- **Fact or Opinion**: Decide whether a statement is a fact or an opinion in Room 1.
- **Fake Headlines**: Judge single headlines, and find the fake one among three, in Room 2.
- **Fake News**: Check who published a story and what proof it gives, then judge it in Room 3.
- **Scoring**: Lose a fixed number of points for each wrong answer, and carry what is left into the total.
- **Front Page**: Finish with a front page of your own answers, and save it as a picture.
- **Awards**: Earn an award from Cyberwellness Novice to Cyberwellness Arcane Champion based on the final score.
- **Tips**: Read a random cyberwellness tip in every room.

## Tech Stack

- [TanStack Start](https://tanstack.com/start) and [React](https://react.dev) for routing, server rendering, and the user interface.
- [React Bootstrap](https://react-bootstrap.github.io) and [Bootstrap](https://getbootstrap.com) for layout, components, and styling.
- [SWR](https://swr.vercel.app) for loading the quiz content.
- [React Markdown](https://github.com/remarkjs/react-markdown) for rendering page copy.
- [Cloudflare Workers](https://developers.cloudflare.com/workers) for hosting.
- [Alchemy](https://alchemy.run) for declaring and deploying the Cloudflare resources.
- [Bun](https://bun.sh) for dependencies, linting, formatting, type checking, and tests.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) 1.5 or newer
- [Node.js](https://nodejs.org) 22.23 or newer
- [Just](https://just.systems)

### Setup

1. Run `just setup` to install packages.

   ```sh
   just setup
   ```

2. Run `just start` and open http://localhost:3000. The app needs no secrets.

   ```sh
   just start
   ```

## Documentation

- [Agent Instructions](AGENTS.md)
- [Product Specifications](PRODUCT.md)
- [Design System](DESIGN.md)
- [Documentation Guidelines](docs/README.md)
- [Local Development](docs/guides/development.md)
- [Deployment](docs/guides/deployment.md)
- [Security Checks](docs/guides/security-checks.md)

## License

Licensed under the [MIT License](LICENSE).
