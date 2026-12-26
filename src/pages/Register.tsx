import { RegisterForm } from "../forms";

export default function Register() {
  return (
<div className={"auth-page"}>{" "}<div className={"auth-card"}>{" "}<div className={"auth-header"}>{" "}<a href={"#/"} className={"auth-logo"}>Essence</a>{" "}<button id={"theme-toggle"} className={"theme-toggle-btn"} aria-label={"Toggle light mode"} title={"Toggle light / dark mode"}>{" "}<i className={"fas fa-moon"} />{" "}</button>{" "}</div>{" "}<h2 className={"auth-title"}>Create Account</h2>{" "}<p className={"auth-subtitle"}>Join Essence for early access to new releases and exclusive offers.</p>{" "}<RegisterForm />{" "}<p className={"auth-switch"}>{"Already have an account? "}<a href={"#/login"}>Log In</a></p>{" "}</div>{" "}</div>
  );
}
