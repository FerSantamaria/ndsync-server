import { Request } from 'express';

export interface FileInfo {
  name: string;
  size: number;
  modified: Date;
}

export interface Backup {
  [consoleName: string]: {
    [gameName: string]: FileInfo[];
  };
}

export interface UploadRequest extends Request {
  body: {
    console?: string;
    game?: string;
  };
}
