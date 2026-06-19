import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Shield,
  UserCog,
  Users,
  ArrowRight,
  Sparkles,
  LogIn,
} from "lucide-react";
import { UserRole } from "@/types";
import { mockUsers, mockDepartments } from "@/utils/mockData";
import { ROLE_LABELS } from "@/utils/constants";
import { useAuthStore } from "@/store/useAuthStore";

const roleIcons = {
  employee: User,
  supervisor: UserCog,
  admin: Shield,
};

const roleGradients = {
  employee: "from-primary-600 to-primary-800",
  supervisor: "from-purple-600 to-purple-800",
  admin: "from-accent-500 to-accent-700",
};

const roleGlows = {
  employee: "hover:shadow-glow-blue",
  supervisor: "hover:shadow-[0_0_25px_rgba(139,92,246,0.4)]",
  admin: "hover:shadow-glow-orange",
};

const roleColors = {
  employee: "text-primary-400",
  supervisor: "text-purple-400",
  admin: "text-accent-400",
};

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [hoveredUserId, setHoveredUserId] = useState<string | null>(null);

  const roles: UserRole[] = ["employee", "supervisor", "admin"];

  const filteredUsers = selectedRole
    ? mockUsers.filter((u) => u.role === selectedRole)
    : [];

  const getDepartmentName = (deptId: string) => {
    return mockDepartments.find((d) => d.id === deptId)?.name ?? "未知部门";
  };

  const handleLogin = (userId: string) => {
    login(userId);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
      <div className="absolute inset-0 grid-bg opacity-50" />

      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: "1.5s" }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: "0.75s" }} />

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow-blue animate-float">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-400 via-purple-400 to-accent-400 bg-clip-text text-transparent">
              闲置交易平台
            </h1>
          </div>
          <p className="text-dark-400 text-lg">企业内部二手物品交易管理系统</p>
        </div>

        {!selectedRole ? (
          <div className="w-full max-w-5xl">
            <p className="text-center text-dark-300 mb-8 text-lg">请选择登录角色</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {roles.map((role) => {
                const Icon = roleIcons[role];
                const userCount = mockUsers.filter((u) => u.role === role).length;

                return (
                  <button
                    key={role}
                    onClick={() => setSelectedRole(role)}
                    className={`group glass-card-hover rounded-3xl p-8 text-left ${roleGlows[role]} transform hover:-translate-y-1 transition-all duration-300`}
                  >
                    <div
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${roleGradients[role]} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {ROLE_LABELS[role]}
                    </h3>
                    <p className={`text-sm ${roleColors[role]} mb-4`}>
                      共 {userCount} 位用户
                    </p>
                    <div className="flex items-center gap-2 text-dark-400 group-hover:text-white transition-colors">
                      <span className="text-sm">选择该角色</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="w-full max-w-4xl">
            <button
              onClick={() => setSelectedRole(null)}
              className="mb-6 text-dark-400 hover:text-white flex items-center gap-2 transition-colors group"
            >
              <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
              返回角色选择
            </button>

            <div className="glass-card rounded-3xl p-8">
              <div className="flex items-center gap-4 mb-8">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${roleGradients[selectedRole]} flex items-center justify-center shadow-lg`}
                >
                  {(() => {
                    const Icon = roleIcons[selectedRole];
                    return <Icon className="w-7 h-7 text-white" />;
                  })()}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    选择{ROLE_LABELS[selectedRole]}账号
                  </h2>
                  <p className="text-dark-400">点击卡片即可快速登录</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleLogin(user.id)}
                    onMouseEnter={() => setHoveredUserId(user.id)}
                    onMouseLeave={() => setHoveredUserId(null)}
                    className="group relative glass-card-hover rounded-2xl p-5 text-left overflow-hidden"
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-14 h-14 rounded-xl bg-dark-700 border-2 border-white/10 group-hover:border-primary-500/50 transition-colors"
                        />
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-green-500 border-2 border-dark-800 flex items-center justify-center">
                          <Users className="w-2.5 h-2.5 text-white" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-semibold text-white truncate mb-1">
                          {user.name}
                        </h4>
                        <p className="text-xs text-dark-400 truncate mb-2">
                          {getDepartmentName(user.departmentId)}
                        </p>
                        <p className="text-xs text-dark-500 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mt-4 flex items-center justify-between pt-4 border-t border-white/5 transition-all duration-300 ${hoveredUserId === user.id ? "opacity-100" : "opacity-50"}`}
                    >
                      <span className={`text-sm font-medium ${roleColors[selectedRole]}`}>
                        {ROLE_LABELS[user.role]}
                      </span>
                      <div className="flex items-center gap-1.5 text-primary-400 group-hover:gap-2 transition-all">
                        <LogIn className="w-4 h-4" />
                        <span className="text-sm font-medium">登录</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-12 text-center">
          <p className="text-dark-500 text-sm">
            © 2024 闲置交易平台 · 安全 · 高效 · 环保
          </p>
        </div>
      </div>
    </div>
  );
}
