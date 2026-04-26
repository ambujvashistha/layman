# Layman

Layman is a mobile news reading app built with React Native and Expo. It simplifies startup and tech news by combining clean article browsing, AI-powered summaries, saved articles, and a conversational “Ask Layman” experience for easier understanding and better retention.

# Demo Walkthrough

<table width="100%">
  <tr height="120">
    <td width="30%" valign="top">
      <h2>Clean news discovery</h2><br />
      Browse startup and tech stories through a minimal and distraction-free reading experience.
    </td>
    <td width="40%" align="center" valign="top" rowspan="3">
      <img src="./assets/layman_final.gif" alt="Layman Demo Walkthrough" width="260" /><br /><br />
      <h2>Layman Demo Walkthrough</h2>
    </td>
    <td width="30%" valign="top">
      <h2>AI-powered summaries</h2><br />
      Breaks articles into simple swipeable summary cards for faster understanding.
    </td>
  </tr>
  <tr height="120">
    <td valign="top">
      <h2>Saved articles flow</h2><br />
      Users can bookmark stories and revisit them anytime from the saved section.
    </td>
    <td valign="top">
      <h2>Ask Layman chat</h2><br />
      A conversational assistant helps explain articles in simpler language and context.
    </td>
  </tr>
  <tr height="120">
    <td valign="top">
      <h2>Authentication system</h2><br />
      Secure login and signup flow powered by Supabase authentication.
    </td>
    <td valign="top">
      <h2>Smooth mobile UX</h2><br />
      Built with clean navigation, search flow, and a mobile-first reading experience.
    </td>
  </tr>
</table>

## Screenshots

<table width="100%">
  <tr>
    <td align="center" width="33.33%">
      <img src="./assets/layman_homescreen.jpeg" alt="Home Screen" width="90%" /><br /><br />
      <b>Home Screen</b>
    </td>
    <td align="center" width="33.33%">
      <img src="./assets/ask_layman_screen.jpeg" alt="Article Detail Screen" width="90%" /><br /><br />
      <b>Ask Layman</b>
    </td>
    <td align="center" width="33.33%">
      <img src="./assets/layman_save_screen.jpeg" alt="Saved Screen" width="90%" /><br /><br />
      <b>Saved Articles</b>
    </td>
  </tr>
</table>

## Highlights

- Built a mobile-first news app focused on simplifying startup and tech content for readers
- Implemented AI-powered swipeable article summaries and conversational article explanation flow
- Added Supabase authentication and persistent saved articles with secure row-level access control
- Structured the app with reusable screens, navigation flow, and scalable frontend architecture

## Features

- News feed for startup and tech articles
- AI-powered simplified article summaries
- Swipeable summary cards with pagination
- Ask Layman conversational article explanation
- Save/bookmark articles with persistence
- Search inside saved articles
- Login and signup with Supabase authentication
- Clean navigation between Home, Detail, Chat, Saved, and Profile screens

## Tech Stack

- React Native
- Expo
- JavaScript
- Supabase
- React Navigation
- React Hooks

## How It Works

1. The user logs in or creates an account using Supabase authentication.
2. The home screen displays startup and tech news articles.
3. Selecting an article opens the detail screen with simplified summary cards.
4. Users can swipe through summaries or use Ask Layman for conversational explanations.
5. Articles can be bookmarked and accessed later from the Saved screen.

## Project Structure

```text
layman/
├── App.js
├── index.js
├── src/
│   ├── screens/
│   │   ├── AuthScreen.js
│   │   ├── HomeScreen.js
│   │   ├── ArticleDetailScreen.js
│   │   ├── ChatScreen.js
│   │   ├── SavedScreen.js
│   │   ├── ProfileScreen.js
│   │   └── WelcomeScreen.js
│   │
│   ├── navigation/
│   │   └── AppNavigator.js
│   │
│   ├── services/
│   │   ├── chatbot.js
│   │   └── savedArticles.js
│   │
│   ├── lib/
│   │   └── supabase.js
│   │
│   ├── data/
│   │   ├── data.js
│   │   └── mockArticles.js
│   │
│   └── theme/
│       └── theme.js
│
├── supabase/
│   └── schema.sql
├── assets/
└── package.json
