import { AppProvider, useAppState } from "./components/store";
import { LoginScreen } from "./components/LoginScreen";
import { Layout } from "./components/Layout";

function AppContent() {
  const { isLoggedIn } = useAppState();
  if (!isLoggedIn) return <LoginScreen />;
  return <Layout />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
