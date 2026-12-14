import React from 'react';
import Routes from './src/routes';
import { AlertProvider } from './src/shared/context/AlertContext';

export default function App() {
  return (
    <AlertProvider>
      <Routes />
    </AlertProvider>
  );
}