import { AuthGuard } from "@/components/auth-guard";

export default function HouseLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthGuard>
            {children}
        </AuthGuard>
    );
}
