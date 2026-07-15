import { useRoutes } from "react-router-dom";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";

const Router = () => {
  const routing = useRoutes([
    { path: "/", element: <Home /> },
    { path: "/login", element: <Login /> },
  ]);

  return routing;
};

export default Router;
