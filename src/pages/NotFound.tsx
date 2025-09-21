import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen hero-background flex items-center justify-center">
      <div className="text-center glass-card p-12 max-w-md">
        <div className="text-8xl mb-4">🧭</div>
        <h1 className="mb-4 text-4xl font-poppins font-bold text-gradient-primary">404</h1>
        <p className="mb-6 text-lg text-muted-foreground">
          Oops! This career path doesn't exist yet.
        </p>
        <Button asChild className="btn-primary">
          <a href="/">Return to Home</a>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
