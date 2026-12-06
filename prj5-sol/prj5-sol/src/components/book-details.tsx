import React from 'react';

import { Errors } from 'cs544-js-utils';

import { LibraryWs } from '../lib/library-ws.js';

type BookDetailsProps = {
  ws: LibraryWs,
  bookUrl: string,
  errors: Errors.Err[],
  setErrors: (errors: Errors.Err[]) => void,
};

export function BookDetails(props: BookDetailsProps) : React.ReactElement {
  //TODO: display the book at props.bookUrl with its checkout form
  //and borrowers
  return null;
}
