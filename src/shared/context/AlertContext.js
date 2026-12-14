import React, { createContext, useCallback, useContext, useState } from 'react';
import NutrysanModal from '../components/NutrysanModal';

const AlertContext = createContext({
  showAlert: () => {},
  hideAlert: () => {},
});

export function AlertProvider({ children }) {
  const [config, setConfig] = useState({
    visible: false,
    type: 'success',
    title: '',
    message: '',
    primaryText: 'OK',
    onPrimaryPress: null,
    secondaryText: null,
    onSecondaryPress: null,
  });

  const hideAlert = useCallback(() => {
    setConfig((prev) => ({ ...prev, visible: false }));
  }, []);

  const showAlert = useCallback(
    ({
      type = 'success',
      title = '',
      message = '',
      primaryText = 'OK',
      onPrimary,
      secondaryText = null,
      onSecondary,
    }) => {
      setConfig({
        visible: true,
        type,
        title,
        message,
        primaryText,
        onPrimaryPress: () => {
          hideAlert();
          if (onPrimary) onPrimary();
        },
        secondaryText,
        onSecondaryPress: () => {
          hideAlert();
          if (onSecondary) onSecondary();
        },
      });
    },
    [hideAlert]
  );

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
      {children}
      <NutrysanModal
        visible={config.visible}
        type={config.type}
        title={config.title}
        message={config.message}
        primaryText={config.primaryText}
        onPrimaryPress={config.onPrimaryPress}
        secondaryText={config.secondaryText}
        onSecondaryPress={config.onSecondaryPress}
        onClose={hideAlert}
      />
    </AlertContext.Provider>
  );
}

export function useAppAlert() {
  return useContext(AlertContext);
}