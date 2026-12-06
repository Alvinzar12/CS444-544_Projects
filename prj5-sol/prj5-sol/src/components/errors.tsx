import React from 'react';

import { Errors } from 'cs544-js-utils';

//id of the widget an error belongs to, if any
function widgetId(err: Errors.Err) {
  return err.options?.widget ?? err.options?.path;
}

//errors which do not belong to any widget on the screen
export function GlobalErrors(props: { errors: Errors.Err[], widgets: string[] })
{
  const { errors, widgets } = props;
  const global = errors.filter(e => !widgets.includes(widgetId(e)));
  return <ul id="errors">
    {global.map((e, i) => <li key={i} className="error">{e.message}</li>)}
  </ul>;
}

//errors shown below the widget having id widget
export function WidgetErrors(props: { errors: Errors.Err[], widget: string }) {
  const { errors, widget } = props;
  const messages =
    errors.filter(e => widgetId(e) === widget).map(e => e.message);
  return <span className="error" id={`${widget}-error`}>
    {messages.join(' ')}
  </span>;
}
