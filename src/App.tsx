/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ViewerApp } from './components/ViewerApp';
import { AdminApp } from './components/AdminApp';
import { AppConfig } from './types';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin" element={<AdminApp />} />
        <Route path="/" element={<ViewerApp />} />
      </Routes>
    </BrowserRouter>
  );
}
