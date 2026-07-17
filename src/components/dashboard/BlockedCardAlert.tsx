import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";

export function BlockedCardAlert() {
  return (
    <Alert severity="warning" sx={{ mb: 2 }}>
      <Typography variant="body2">
        Su tarjeta se encuentra bloqueada. Para mas informacion comuniquese con servicio al
        cliente.
      </Typography>
    </Alert>
  );
}
