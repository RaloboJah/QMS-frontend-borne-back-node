import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { KioskPage } from "./pages/Kiosk";
import { PriorityPage } from "./pages/Priority";
import { DonePage } from "./pages/Done";
import { ThemeProvider } from "./shared/context/ThemeContext";
import { ConfigurationGuide } from "./pages/ConfigurationGuide/ConfigurationGuide";

function App() {
  return (
    <ThemeProvider>
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/:slug/borne" element={<KioskPage />} />
          <Route path="/:slug/borne/priority" element={<PriorityPage />} />
          <Route path="/:slug/borne/done" element={<DonePage />} />

          <Route path="*" element={<ConfigurationGuide type="borne" />} />
        </Routes>
      </BrowserRouter>
    </div>
    </ThemeProvider>
  );
}

export default App;
