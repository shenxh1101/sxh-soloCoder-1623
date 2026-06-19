import { useMemo } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { UserRole } from "../types";

interface PermissionResult {
  isEmployee: boolean;
  isSupervisor: boolean;
  isAdmin: boolean;
  canAudit: boolean;
  canViewAll: boolean;
  canManageConfig: boolean;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
}

export function usePermission(): PermissionResult {
  const currentUser = useAuthStore((state) => state.currentUser);

  const role = currentUser?.role ?? null;

  return useMemo(() => {
    const isEmployee = role === "employee";
    const isSupervisor = role === "supervisor";
    const isAdmin = role === "admin";
    const canAudit = isSupervisor || isAdmin;
    const canViewAll = isAdmin;
    const canManageConfig = isAdmin;

    const hasRole = (roles: UserRole | UserRole[]): boolean => {
      if (!role) return false;
      const roleList = Array.isArray(roles) ? roles : [roles];
      return roleList.includes(role);
    };

    return {
      isEmployee,
      isSupervisor,
      isAdmin,
      canAudit,
      canViewAll,
      canManageConfig,
      hasRole,
    };
  }, [role]);
}

export function canAuditDepartment(departmentId: string): boolean {
  const currentUser = useAuthStore.getState().currentUser;
  if (!currentUser) return false;

  if (currentUser.role === "admin") return true;

  if (currentUser.role === "supervisor") {
    return currentUser.departmentId === departmentId;
  }

  return false;
}
