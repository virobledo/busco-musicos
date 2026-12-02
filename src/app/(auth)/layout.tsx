import { Container } from "@/components/layout/container";

/**
 * Route group `(auth)`: adds no URL segment, the routes are still `/login`
 * and `/registro`. It just centers the form on the screen.
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <Container className="flex min-h-[calc(100dvh-16rem)] items-center justify-center py-12">
      <div className="w-full max-w-md">{children}</div>
    </Container>
  );
}
