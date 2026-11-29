# E_5_SavorSpot
# SavorSpot — F-6 Markaz, Islamabad

A multi-page restaurant web application built with vanilla **HTML5**, **CSS3**, and **JavaScript**, featuring an interactive menu catalog, persistent cart state via `localStorage` (`savorCart`), and multi-page navigation hosted on **GitHub Pages**.

## Live Demo & Repository Links

* **Live Website:** https://asadullah-ijaz.github.io/E_5_SavorSpot/
* **GitHub Repository:** https://github.com/Asadullah-Ijaz/E_5_SavorSpot
* **Order / Feedback / Reservation Form: https://docs.google.com/forms/d/e/1FAIpQLSdyO7ulsKjE-7szD6TTQAYfsGGKEtAdG1BNiy0-QAqqMA2GmQ/viewform?usp=sharing&ouid=117022917759090991429

## Key Features & Pages

* **Home & Navigation:** Brand showcase for SavorSpot (F-6 Markaz, Islamabad) with multi-page routing across sections.
* **Menu (`pages/menu.html`):** Interactive dish catalog with category filter pills, live search bar, localized food photography under `images/`, cart drawer (`#savorCart`), cart counter (`#navCartCount`), and toast notifications persisted in `localStorage` under `"savorCart"`.
* **Additional Team Pages:** Deals, Gallery, Chefs, Reviews, and Catering sections integrated across merged pull requests.

## Tech Stack

* **Frontend:** Semantic HTML5, CSS3, Vanilla JavaScript
* **State Persistence:** Browser `localStorage` (`"savorCart"`)
* **Version Control & Hosting:** Git, GitHub, GitHub Pages

## Project Structure

```text
E_5_SavorSpot/
├── index.html
├── pages/
│   └── menu.html
├── css/
│   └── menu.css
├── js/
│   └── menu.js
├── images/
└── docs/
    └── ai-logs/
