import { Module } from '@nestjs/common';
import { MaterialIssuesService } from './material-issues.service';
import { MaterialIssuesController } from './material-issues.controller';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [EventsModule],
  controllers: [MaterialIssuesController],
  providers: [MaterialIssuesService],
  exports: [MaterialIssuesService],
})
export class MaterialIssuesModule {}
