import React from 'react';
import ReactDOM from 'react-dom/client';
import { Amplify } from 'aws-amplify';
import '@aws-amplify/ui-react/styles.css';
import App from './App';

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: 'us-east-1_Xp3MEfgID',
      userPoolClientId: '5m0sgh9esgdqqd8hrjrdu6o6pc',
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);