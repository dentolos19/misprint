import { Link } from "@tanstack/react-router";
import { Container, Nav, Navbar } from "react-bootstrap";

import Wordmark from "#/components/wordmark";

export default function NavigationBar() {
  return (
    <Navbar className={"border-bottom"} expand>
      <Container>
        <Link className={"navbar-brand d-flex align-items-center gap-2"} to={"/"} activeOptions={{ exact: true }}>
          <img alt={""} src={"/icon.svg"} width={32} height={32} />
          <Wordmark />
        </Link>
        <Nav className={"ms-auto"}>
          <Link className={"nav-link"} to={"/play"}>
            How to Play
          </Link>
          <Link className={"nav-link"} to={"/about"}>
            About
          </Link>
        </Nav>
      </Container>
    </Navbar>
  );
}
