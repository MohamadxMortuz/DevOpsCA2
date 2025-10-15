import Body from './components/Body';
import { Provider } from 'react-redux';
import appStore from './utils/apptore';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <div className="theme-bg theme-text">
        <Provider store={appStore}> 
          <Body/>
        </Provider>
      </div>
    </ThemeProvider>
  );
}

export default App;
