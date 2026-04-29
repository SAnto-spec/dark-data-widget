import React from 'react';
import WidgetContainer from './components/WidgetContainer';

function App() {
  return (
    <>
      <div className="bg-mesh"></div>
      <div className="widget-wrapper animate-fade-in">
        <WidgetContainer />
      </div>
    </>
  );
}

export default App;
