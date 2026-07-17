import Alert from "@mui/material/Alert";

export function SuccessAlert({ message }: { message: string }) {
  return (
    <Alert severity="success" role="status" sx={{ mb: 2 }}>
      {message}
    </Alert>
  );
}
