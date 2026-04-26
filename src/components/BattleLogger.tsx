
import React, { useEffect, useRef } from 'react';
import { BattleLog } from '@/types/game';
import { ScrollArea } from '@/components/ui/scroll-area';

interface BattleLoggerProps {
  logs: BattleLog[];
}

export const BattleLogger: React.FC<BattleLoggerProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogColor = (type: string) => {
    switch (type) {
      case 'player': return 'text-blue-400';
      case 'enemy': return 'text-red-400';
      case 'system': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-xl p-4 border border-purple-500/30 h-96">
      <h4 className="text-white font-semibold mb-4 text-center">Battle Log</h4>
      <ScrollArea className="h-80">
        <div ref={scrollRef} className="space-y-2">
          {logs.length === 0 ? (
            <p className="text-gray-500 text-center text-sm">Battle begins...</p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className={`text-sm p-2 rounded-lg bg-gray-800/50 ${getLogColor(log.type)} animate-fade-in`}
              >
                {log.message}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
