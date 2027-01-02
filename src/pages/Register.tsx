import { RegisterForm } from "../forms";

export default function Register() {
  return (
<main className={"auth-page"}>{" "}<div className={"auth-card"}>{" "}<div className={"auth-header"}>{" "}<a href={"#/"} className={"auth-logo"}>Essence</a>{" "}{" "}</div>{" "}<h2 className={"auth-title"}>Create Account</h2>{" "}<p className={"auth-subtitle"}>Join Essence for early access to new releases and exclusive offers.</p>{" "}<RegisterForm />{" "}<p className={"auth-switch"}>{"Already have an account? "}<a href={"#/login"}>Log In</a></p>{" "}</div>{" "}</main>
  );
}
