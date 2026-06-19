import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "@/components/ui/Toast";
import AppLayout from "@/components/layout/AppLayout";
import BackgroundTasks from "@/components/common/BackgroundTasks";
import { useAuthStore } from "@/store/useAuthStore";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import ItemList from "@/pages/ItemList";
import ItemPublish from "@/pages/ItemPublish";
import ItemDetail from "@/pages/ItemDetail";
import AuditList from "@/pages/AuditList";
import TransactionList from "@/pages/TransactionList";
import ReviewPage from "@/pages/ReviewPage";
import SystemConfig from "@/pages/SystemConfig";
import Notifications from "@/pages/Notifications";

function HomeRedirect() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
}

export default function App() {
  return (
    <ToastProvider>
      <Router>
        <BackgroundTasks />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<HomeRedirect />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/items" element={<ItemList />} />
            <Route path="/items/publish" element={<ItemPublish />} />
            <Route path="/items/:id" element={<ItemDetail />} />
            <Route path="/audit" element={<AuditList />} />
            <Route path="/transactions" element={<TransactionList />} />
            <Route path="/review/:id" element={<ReviewPage />} />
            <Route path="/config" element={<SystemConfig />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
}
