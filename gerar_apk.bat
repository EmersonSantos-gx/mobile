@echo off
title Gerar Nova APK - Nutrysan Mobile
color 0B

echo ==================================================
echo   GERADOR DE ATUALIZACAO APK - NUTRYSAN MOBILE
echo ==================================================
echo.

cd /d D:\NYTRSAN_APP_SANIT\nutrysan-project\mobile

echo [1/2] Validando configuracao do projeto (expo-doctor)...
call npx expo-doctor
if %errorlevel% neq 0 (
  echo.
  echo [AVISO] O expo-doctor encontrou alertas. Verifique acima antes de continuar.
  pause
)

echo.
echo [2/2] Gerando nova APK na nuvem (EAS Build)...
echo.
call npx eas-cli@latest build -p android --profile preview

echo.
echo ==================================================
echo   PROCESSO FINALIZADO!
echo   Baixe o arquivo .apk pelo link exibido acima.
echo   Basta instalar por cima no celular (nao precisa desinstalar).
echo ==================================================
pause