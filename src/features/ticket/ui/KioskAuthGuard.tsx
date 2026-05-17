import React, { useEffect, useState } from "react";
import { apiClient } from "../../../shared/api/apiClient";
import { KioskLogin } from "../../../pages/Kiosk/KioskLogin";

interface KioskAuthGuardProps {
  agenceId?: string | null;
  schemaName?: string | null;
  children: React.ReactNode;
}

export const KioskAuthGuard: React.FC<KioskAuthGuardProps> = ({ agenceId, schemaName, children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const checkAuthStatus = async () => {
      if (!agenceId) {
        if (isMounted) {
          setIsAuthenticated(true);
          setLoading(false);
        }
        return;
      }
      const authKey = `kiosk_auth_${agenceId}`;
      const hasAuth = sessionStorage.getItem(authKey) === "true";

      if (hasAuth) {
        if (isMounted) {
          setIsAuthenticated(true);
          setLoading(false);
        }
        return;
      }

      try {
        const data = await apiClient.post("/public/kiosk/verify-password", {
          agence_id: agenceId,
          password: "",
          schema_name: schemaName
        });

        if (data.valid === true) {
          sessionStorage.setItem(authKey, "true");
          if (isMounted) setIsAuthenticated(true);
        } else {
          if (isMounted) setIsAuthenticated(false);
        }
      } catch (err) {
        console.error("Error checking kiosk security:", err);

        if (isMounted) setIsAuthenticated(false);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    checkAuthStatus();

    return () => {
      isMounted = false;
    };
  }, [agenceId]);

  const handleLoginSuccess = () => {
    sessionStorage.setItem(`kiosk_auth_${agenceId}`, "true");
    setIsAuthenticated(true);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <div className="loader-spinner"></div>
      </div>
    );
  }

  if (!agenceId || isAuthenticated) return <>{children}</>;

  return <KioskLogin agenceId={agenceId} schemaName={schemaName} onSuccess={handleLoginSuccess} />;
};
