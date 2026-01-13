import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Digital Field Operations API - v1.0.0';
  }
}
