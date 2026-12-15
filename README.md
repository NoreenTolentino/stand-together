# Stand Together

An anti-racism reporting and support system built with HTML, CSS, and JavaScript. People can report incidents (anonymously if they choose), staff can follow each case through to closure, and the community can find support resources and events.

**Live preview:** https://your-username.github.io/stand-together/

## Features

- Public home page that explains the mission, how reporting works, and upcoming events
- Incident report form with an anonymous option, a reference number, and a status tracker
- Learn page with an active bystander guide, a myth or fact quiz, and common questions
- Support resources and events with "I'm going" counts
- Community pledge wall
- Staff area with a dashboard, case tracking (new, under review, action taken, closed), staff notes, filters, and CSV export
- Staff can add, edit, and delete resources and events
- Responsive layout, data saved in the browser (localStorage)
- Demo staff login with the account pre-filled (admin / admin123), not real security

## Run

Open `index.html` in a browser.

## Project structure

```
stand-together/
├── index.html
├── README.md
├── css/style.css
└── js/
    ├── app.js
    ├── render.js
    └── store.js
```

## Note

This is a demo. Data stays in your own browser. Before real use, add a backend, real accounts, and proper privacy protection for the people who report.