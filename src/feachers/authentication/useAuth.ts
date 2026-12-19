import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getOtp, signupUser } from "../../services/userAuthService";
import toast from "react-hot-toast";

export default function useGetOtp() {
  const queryClient = useQueryClient();

  const { isPending: isCreating, mutate: createUser } = useMutation({
    mutationFn: getOtp,
    onSuccess: (data) => {
      toast.success(data.message);

      queryClient.invalidateQueries({
        queryKey: ["user"],
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "خطایی رخ داد");
    },
  });

  const { isPending: isRegistering, mutate: registerUser } = useMutation({
    mutationFn: signupUser,
    onSuccess: (data) => {
      toast.success(data.message);

      queryClient.invalidateQueries({
        queryKey: ["user"],
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "خطایی رخ داد");
    },
  });

  return { isCreating, createUser, isRegistering, registerUser };
}
