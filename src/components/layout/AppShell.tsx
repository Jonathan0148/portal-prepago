"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Box from "@mui/material/Box";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/ExitToApp";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { ROUTES } from "@/constants/routes";
import { apiFetch } from "@/lib/apiClient";
import { BFF_PATHS } from "@/constants/api";

const DRAWER_WIDTH = 260;

interface NavItem {
  href: string;
  label: string;
}

export function AppShell({
  appName,
  documentsEnabled,
  children,
}: {
  appName: string;
  documentsEnabled: boolean;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const navItems: NavItem[] = [
    { href: ROUTES.dashboard, label: "Inicio" },
    { href: ROUTES.blockCard, label: "Bloqueo de tarjeta" },
    { href: ROUTES.passwordChange, label: "Cambio de clave" },
    { href: ROUTES.emailChange, label: "Cambio de correo" },
    ...(documentsEnabled
      ? [
          { href: ROUTES.documents, label: "Extractos" },
          { href: ROUTES.certificates, label: "Certificados" },
        ]
      : []),
  ];

  async function handleLogout() {
    await apiFetch(BFF_PATHS.sessionLogout, { method: "POST" });
    router.push(ROUTES.login);
    router.refresh();
  }

  const drawerContent = (
    <List>
      {navItems.map((item) => (
        <ListItemButton
          key={item.href}
          component={Link}
          href={item.href}
          selected={pathname === item.href}
          onClick={() => !isDesktop && setOpen(false)}
        >
          <ListItemText primary={item.label} />
        </ListItemButton>
      ))}
    </List>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100dvh" }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          {!isDesktop && (
            <IconButton
              color="inherit"
              aria-label="Abrir menu"
              edge="start"
              onClick={() => setOpen(true)}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {appName}
          </Typography>
          <IconButton color="inherit" aria-label="Cerrar sesion" onClick={() => void handleLogout()}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer
        variant={isDesktop ? "permanent" : "temporary"}
        open={isDesktop ? true : open}
        onClose={() => setOpen(false)}
        sx={{
          width: isDesktop ? DRAWER_WIDTH : undefined,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box" },
        }}
      >
        <Toolbar />
        {drawerContent}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
