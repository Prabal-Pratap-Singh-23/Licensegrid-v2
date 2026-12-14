import { useSelector } from "react-redux";

// Role-based access: admins can edit, viewers can only look
export default function useIsAdmin() {
  return useSelector((s) => s.settings.role === "admin");
}
