import { act } from 'react-dom/test-utils';
import { createRoot, Root } from 'react-dom/client';
import App from './App';

declare global {
  // eslint-disable-next-line no-var
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('App integration', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    act(() => {
      root = createRoot(container);
      root.render(<App />);
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const getTextarea = (): HTMLTextAreaElement => {
    const textarea = container.querySelector('textarea:not([readonly])');
    if (!textarea) {
      throw new Error('input textarea not found');
    }
    return textarea as HTMLTextAreaElement;
  };

  const setTextareaValue = (value: string) => {
    const textarea = getTextarea();
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
    act(() => {
      setter!.set!.call(textarea, value);
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };

  it('renders the default elements in their cells', () => {
    expect(container.querySelector('[data-testid="cell-1-1"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="cell-2-3"]')).not.toBeNull();
    expect(getTextarea().value).toContain('1;1;First Name;TEXT_INPUT;Enter first name');
  });

  it('re-renders the grid in real time when the input text changes', () => {
    expect(container.querySelector('[data-testid="cell-5-5"]')).toBeNull();

    setTextareaValue('5;5;Zip;TEXT_INPUT;Enter zip');

    expect(container.querySelector('[data-testid="cell-5-5"]')).not.toBeNull();
    // Padding ring around the single element at (5,5).
    expect(container.querySelector('[data-testid="cell-4-4"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="cell-6-6"]')).not.toBeNull();
  });

  it('reports invalid lines without breaking valid ones', () => {
    setTextareaValue('1;1;Name;TEXT_INPUT;hint\nx;2;Bad;TEXT_INPUT;hint');

    expect(container.textContent).toContain('Line 2');
    expect(container.textContent).toContain('not an integer');
    expect(container.querySelector('[data-testid="cell-1-1"]')).not.toBeNull();
  });
});
