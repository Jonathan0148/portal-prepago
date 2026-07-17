import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import type { MovementResponse } from "@/types/bff";

/**
 * Nota (KNOWN_LIMITATIONS.md): el frontend legacy descompone authorizationNumber en
 * comision/IVA/GMF mediante offsets de substring no documentados formalmente; al no poder
 * verificar esos offsets exactos contra el contrato, se muestra el campo tal cual lo entrega el
 * BFF en vez de inventar una logica de parseo no verificada.
 */
export function MovementsTable({ movements }: { movements: MovementResponse[] }) {
  if (movements.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 3, textAlign: "center" }}>
        <Typography color="text.secondary">No hay movimientos para mostrar.</Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" aria-label="Movimientos recientes">
        <TableHead>
          <TableRow>
            <TableCell>Fecha</TableCell>
            <TableCell>Hora</TableCell>
            <TableCell>Tipo</TableCell>
            <TableCell align="right">Monto</TableCell>
            <TableCell>Autorizacion</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {movements.map((movement, index) => (
            <TableRow key={`${movement.authorizationNumber}-${index}`}>
              <TableCell>{movement.transactionDate}</TableCell>
              <TableCell>{movement.transactionTime}</TableCell>
              <TableCell>{movement.transactionType}</TableCell>
              <TableCell align="right">{movement.amount}</TableCell>
              <TableCell>{movement.authorizationNumber}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
