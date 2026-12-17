import React from 'react'; import { createRoot } from 'react-dom/client'; import { BrowserRouter } from 'react-router-dom'; import App from './App'; import Login from './pages/Login'; import './styles.css';
// /login is the public sign-in page; everything else lives under /portal (the website itself is served at /).
const isLogin = location.pathname.replace(/\/+$/, '') === '/login';
createRoot(document.getElementById('root')).render(isLogin ? <Login /> : <BrowserRouter basename="/portal"><App /></BrowserRouter>);
