import { Component, type ReactNode } from "react";

/** Si el navegador no puede con el 3D, se quita y la página sigue sin él. */
export class SinFallo extends Component<{ children: ReactNode; alFallar: () => void }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  componentDidCatch() {
    this.props.alFallar();
  }
  render() {
    return this.state.fallo ? null : this.props.children;
  }
}
