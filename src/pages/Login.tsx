import { LoginForm } from "../forms";

export default function Login() {
  return (
<main className={"auth-page"}>{" "}<div className={"auth-card"}>{" "}<div className={"auth-header"}>{" "}<a href={"#/"} className={"auth-logo"}>Essence</a>{" "}{" "}</div>{" "}<h2 className={"auth-title"}>Welcome Back</h2>{" "}<p className={"auth-subtitle"}>Sign in to access your fragrance collection.</p>{" "}<LoginForm />{" "}<p className={"auth-switch"}>{"Don't have an account? "}<a href={"#/register"}>Register</a></p>{" "}</div>{" "}</main>
  );
}
