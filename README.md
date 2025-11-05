# Lovable Ideas Survey

A professional, production-ready survey application built with Vite, Firebase, and modern web technologies.

## Features

- **Multi-language Support**: English and Sinhala (සිංහල)
- **Real-time Data Storage**: Firebase Firestore with anonymous authentication
- **Security**: Firestore rules for authenticated access only
- **Responsive Design**: Works on all devices
- **Loading States**: Professional loading spinner during initialization
- **Progress Tracking**: Visual progress bar
- **Typewriter Effect**: Engaging question animations
- **Keyboard Navigation**: Arrow keys and Enter support

## Tech Stack

- **Frontend**: Vite, JavaScript (ES6+), CSS3
- **Backend**: Firebase Firestore
- **Authentication**: Firebase Anonymous Auth
- **Build Tool**: Vite
- **Deployment**: Static hosting (Firebase, Vercel, Netlify)

## Project Structure

```
├── dist/                 # Production build output
├── src/
│   ├── config.js         # Firebase configuration (env vars)
│   ├── main.js           # Main application logic
│   └── style.css         # Styles
├── firestore.rules       # Firestore security rules
├── index.html            # Main HTML file
├── package.json          # Dependencies and scripts
├── vite.config.js        # Vite configuration
├── .env                  # Environment variables (gitignored)
└── README.md             # This file
```

## Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lovable-ideas-survey
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   - Create a Firebase project at https://console.firebase.google.com/
   - Enable Firestore Database
   - Enable Anonymous Authentication
   - Copy your Firebase config to `.env` file:
   ```
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
   VITE_FIREBASE_PROJECT_ID=your_project
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

4. **Deploy Firestore Rules**
   ```bash
   firebase deploy --only firestore:rules
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

6. **Build for production**
   ```bash
   npm run build
   ```

## Security Features

- **Environment Variables**: Firebase config stored securely in `.env`
- **Anonymous Authentication**: Users authenticated without personal data
- **Firestore Rules**: Strict access control for survey data
- **No Sensitive Data Exposure**: All sensitive keys are server-side only

## Deployment

The built files in `dist/` can be deployed to any static hosting service:

- **Firebase Hosting**: `firebase deploy --only hosting`
- **Vercel**: Connect repository and deploy
- **Netlify**: Drag & drop `dist/` folder or connect repository
- **GitHub Pages**: Use GitHub Actions for automated deployment

## Data Structure

Survey responses are stored in Firestore with the following structure:

```javascript
{
  startedAt: Timestamp,
  status: 'in-progress' | 'completed',
  completedAt: Timestamp, // only when completed
  responses: {
    0: {
      question_en: "Question in English",
      question_si: "ප්‍රශ්නය සිංහලෙන්",
      answer: "User's answer or 'skipped'"
    },
    // ... more responses
  }
}
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
