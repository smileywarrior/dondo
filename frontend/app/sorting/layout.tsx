import { AuthGuard } from "@/components/auth-guard";

export default function SortingLayout({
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
