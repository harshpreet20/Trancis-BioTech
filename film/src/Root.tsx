import {Composition} from 'remotion';
import './fonts';
import {Storyboard} from './Storyboard';

// 8 scenes x 120 frames, minus 7 transitions x 20 frames = 820 frames (27.3s at 30fps)
export const Root: React.FC = () => {
  return (
    <Composition
      id="TrancisStoryboard"
      component={Storyboard}
      durationInFrames={820}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{url: 'trancisbiotech.com'}}
    />
  );
};
