import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      richColors
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "bg-zinc-900 border border-zinc-800 text-white font-light",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
