import { Component } from 'react';
import { ErrorState } from './StateViews';
export default class ErrorBoundary extends Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (this.state.err) {
      return <ErrorState text={String(this.state.err.message || this.state.err)} onRetry={() => this.setState({ err: null })} />;
    }
    return this.props.children;
  }
}
