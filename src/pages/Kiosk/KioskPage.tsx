import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { TicketKiosk } from "../../features/ticket/ui/TicketKiosk";
import { apiClient } from "../../shared/api/apiClient";
import { KioskAuthGuard } from "../../features/ticket/ui/KioskAuthGuard";
import { useTheme } from "../../shared/context/ThemeContext";

interface Props {
  userAgenceId?: string | null;
}

export const KioskPage: React.FC<Props> = ({ userAgenceId }) => {
  const { slug } = useParams<{ slug: string }>();
  const { applyColorsLocally } = useTheme();
  const [agence, setAgence] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [priorities, setPriorities] = useState<any[]>([]);
  const [schemaName, setSchemaName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      const fetchAgenceBySlug = async () => {
        setLoading(true);
        try {
          const data = await apiClient.get(`/public/kiosk/resolve/${slug}`);
          if (data && data.agence) {
            setAgence(data.agence);
            setServices(data.services || []);
            setPriorities(data.priorities || []);
            setSchemaName(data.schema_name);
            
            // Appliquer le thème si présent
            if (data.theme) {
              applyColorsLocally({
                primaryColor: data.theme.primary_color,
                secondaryColor: data.theme.secondary_color
              });
            }
          }
        } catch (err) {
          console.error("Error fetching agence by slug:", err);
          setError("Agence introuvable");
        } finally {
          setLoading(false);
        }
      };
      fetchAgenceBySlug();
    }
  }, [slug]);

  const activeAgenceId = slug ? agence?.id : userAgenceId;

  if (slug && loading) {
    return (
      <div
        style={{
          display: "flex",
          height: "100vh",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.2rem",
          fontWeight: "bold",
        }}
      >
        Chargement de la borne...
      </div>
    );
  }

  if (slug && error) {
    return (
      <div
        style={{
          display: "flex",
          height: "100vh",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--danger-color)",
          fontSize: "1.2rem",
          fontWeight: "bold",
        }}
      >
        {error}
      </div>
    );
  }

  return (
    <KioskAuthGuard agenceId={activeAgenceId} schemaName={schemaName}>
      <TicketKiosk
        key={activeAgenceId || "kiosk-main-key"}
        userAgenceId={activeAgenceId ?? null}
        services={services}
        priorities={priorities}
        agence={agence}
        schemaName={schemaName}
      />
    </KioskAuthGuard>
  );
};

