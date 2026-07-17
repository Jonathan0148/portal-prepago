import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

export default function LoginLoading() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100dvh" }}>
      <CircularProgress aria-label="Cargando" />
    </Box>
  );
}
