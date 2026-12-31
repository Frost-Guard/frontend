import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router";
import { X } from "lucide-react";
import toast, { ToastBar, Toaster } from "react-hot-toast";
import { Landing } from "./pages/Landing";
import NetworkWatcher from "./components/NetworkWatcher";
import Login from "./pages/Login";
import Timeline from "./pages/Timeline.tsx";
import Home from "./pages/Home";
import { RequireAuth } from "./components/RequireAuth";
import Profile from "./pages/Profile.tsx";

const queryClient = new QueryClient();

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Toaster
                    position="bottom-right"
                    containerStyle={{
                        bottom: 20,
                        right: 16,
                        left: 16,
                    }}
                    toastOptions={{
                        style: {
                            border: "2px solid #171717",
                            background: "#FFFFFF",
                            color: "#171717",
                            boxShadow: "4px 4px 0 #171717",
                            fontWeight: 600,
                        },
                    }}
                >
                    {(t) => (
                        <ToastBar toast={t}>
                            {({ icon, message }) => (
                                <>
                                    {icon}
                                    {message}
                                    {t.type !== "loading" && (
                                        <button
                                            type="button"
                                            onClick={() => toast.dismiss(t.id)}
                                            aria-label="Close"
                                            className="ml-3 shrink-0 inline-flex items-center justify-center w-6 h-6 bg-[#FFFFFF] text-[#171717] border-2 border-[#171717] shadow-[2px_2px_0_#171717] hover:bg-[#171717] hover:text-[#FFFFFF] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer"
                                        >
                                            <X size={13} strokeWidth={3} />
                                        </button>
                                    )}
                                </>
                            )}
                        </ToastBar>
                    )}
                </Toaster>

                <NetworkWatcher />

                <Routes>
                    <Route path="/" element={<Landing />} />
                     <Route path="/login" element={<Login />} />


                     <Route element={<RequireAuth />}>
                       <Route path="/home" element={<Home />} />
                       <Route path="/timeline" element={<Timeline />} />

                       <Route path="/profile" element={<Profile />} />
                     </Route>
                </Routes>
            </BrowserRouter>
        </QueryClientProvider>
    );
}