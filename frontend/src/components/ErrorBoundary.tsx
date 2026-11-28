import { Component, type ErrorInfo, type ReactNode } from 'react';
import { withTranslation, type WithTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface Props extends WithTranslation {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundaryInner extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled application error:', error, info);
  }

  render() {
    const { t } = this.props;
    if (this.state.hasError) {
      return (
        <main className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="page-heading font-bold text-[#172B1F]">
            {t('errors.unexpectedTitle')}
          </h1>
          <p className="mt-3 text-base text-[#647067]">{t('errors.unexpectedBody')}</p>
          <Link
            to="/"
            onClick={() => this.setState({ hasError: false })}
            className="mt-6 inline-flex min-h-[48px] items-center rounded-xl bg-[#166534] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14532D]"
          >
            {t('errors.returnHome')}
          </Link>
        </main>
      );
    }

    return this.props.children;
  }
}

export const ErrorBoundary = withTranslation()(ErrorBoundaryInner);
