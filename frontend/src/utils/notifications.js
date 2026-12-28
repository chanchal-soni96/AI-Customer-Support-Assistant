
import toast from "react-hot-toast";

const notifications = {
  success: (message) => toast.success(message),

  error: (message) => toast.error(message),

  loading: (message) => toast.loading(message),

  info: (message) =>
    toast(message, {
      icon: "💡",
    }),

  dismiss: (id) => toast.dismiss(id),
};

export default notifications;
