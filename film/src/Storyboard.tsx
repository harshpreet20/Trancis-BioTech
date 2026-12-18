import {linearTiming, springTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {Prologue} from './scenes/Prologue';
import {WhoWeAre} from './scenes/WhoWeAre';
import {Scale} from './scenes/Scale';
import {Portfolio} from './scenes/Portfolio';
import {Science} from './scenes/Science';
import {Quality} from './scenes/Quality';
import {Footprint} from './scenes/Footprint';
import {Outro} from './scenes/Outro';

export type StoryboardProps = {
  url: string;
};

// The film mirrors the website's chapter order, so the same narrative
// can run as a homepage hero loop, an investor-day opener or a social cut.
export const Storyboard: React.FC<StoryboardProps> = ({url}) => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="00 Prologue" durationInFrames={120}>
        <Prologue />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={wipe({direction: 'from-bottom'})}
        timing={springTiming({config: {damping: 200}, durationInFrames: 20})}
      />
      <TransitionSeries.Sequence name="01 Who we are" durationInFrames={120}>
        <WhoWeAre />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({durationInFrames: 20})}
      />
      <TransitionSeries.Sequence name="02 Scale" durationInFrames={120}>
        <Scale />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({direction: 'from-right'})}
        timing={springTiming({config: {damping: 200}, durationInFrames: 20})}
      />
      <TransitionSeries.Sequence name="03 Portfolio" durationInFrames={120}>
        <Portfolio />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={wipe({direction: 'from-right'})}
        timing={springTiming({config: {damping: 200}, durationInFrames: 20})}
      />
      <TransitionSeries.Sequence name="04 Science" durationInFrames={120}>
        <Science />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({durationInFrames: 20})}
      />
      <TransitionSeries.Sequence name="05 Quality" durationInFrames={120}>
        <Quality />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({direction: 'from-bottom'})}
        timing={springTiming({config: {damping: 200}, durationInFrames: 20})}
      />
      <TransitionSeries.Sequence name="06 Footprint" durationInFrames={120}>
        <Footprint />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({durationInFrames: 20})}
      />
      <TransitionSeries.Sequence name="07 Outro" durationInFrames={120}>
        <Outro url={url} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
